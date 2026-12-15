// Encrypted on-device outbox. Each form keeps one idempotency key across all retries.
const open = () => new Promise((ok, fail) => {
  const r = indexedDB.open('kagadha', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('outbox'); r.result.createObjectStore('keys'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => fail(r.error);
});

async function run(store, mode, op) {
  const db = await open();
  return new Promise((ok, fail) => {
    const tx = db.transaction(store, mode);
    const req = op(tx.objectStore(store));
    tx.oncomplete = () => ok(req.result);
    tx.onerror = tx.onabort = () => fail(tx.error);
  });
}

// Non-extractable AES key. Protects against casual copying, not against code running in this origin.
async function key() {
  let k = await run('keys', 'readonly', s => s.get('aes'));
  if (k) return k;
  k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  await run('keys', 'readwrite', s => s.put(k, 'aes'));
  return k;
}

export async function save(form) {
  const id = crypto.randomUUID();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(),
    new TextEncoder().encode(JSON.stringify(form)));
  await run('outbox', 'readwrite', s => s.put({ iv, data }, id));
  return id;
}

export const pending = () => run('outbox', 'readonly', s => s.getAllKeys()).then(k => k.length);

let busy = false;
export async function sync() {
  if (busy) return;
  busy = true;
  try {
    for (const id of await run('outbox', 'readonly', s => s.getAllKeys())) {
      const { iv, data } = await run('outbox', 'readonly', s => s.get(id));
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await key(), data);
      const res = await fetch('api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': id },
        body: plain,
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`server said ${res.status}`);
      await run('outbox', 'readwrite', s => s.delete(id)); // delete only after confirmation
    }
  } finally { busy = false; }
}

// Exponential backoff, capped at 60 s.
export function startSync(onChange) {
  let delay = 2000, timer;
  const tick = async () => {
    clearTimeout(timer);
    try { await sync(); delay = 2000; } catch { delay = Math.min(delay * 2, 60000); }
    onChange(await pending());
    clearTimeout(timer);
    timer = setTimeout(tick, delay);
  };
  addEventListener('online', () => { delay = 2000; tick(); });
  tick();
  return tick;
}
