import { LANGS, parseField } from './parse.js';
import { FIELDS } from './fields.js';
import { save, startSync } from './outbox.js';

const $ = id => document.getElementById(id);
let index = 0, form = {}, recognition = null;

for (const [code, l] of Object.entries(LANGS)) $('lang').add(new Option(l.name, code));
const lang = () => $('lang').value;
const field = () => FIELDS[index];

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANGS[lang()].locale;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function show() {
  const done = index >= FIELDS.length;
  $('step').hidden = done;
  $('review').hidden = !done;
  if (done) {
    $('summary').replaceChildren(...FIELDS.map(f => {
      const row = document.createElement('tr');
      row.insertCell().textContent = f.label;
      row.insertCell().textContent = form[f.id];
      return row;
    }));
    return;
  }
  $('ask').textContent = field().ask[lang()];
  $('heard').value = $('value').value = $('msg').textContent = '';
}

function understand() {
  const v = parseField(field().type, $('heard').value, lang());
  $('value').value = v ?? '';
  $('msg').textContent = v === null ? 'Not understood. Say it again or type the English value.' : 'Check it, then confirm.';
  // Read back what will be written. Indian-language voices often read Latin names badly.
  if (v !== null) speak(v);
}

$('mic').onclick = () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { $('msg').textContent = 'This browser has no speech input. Type the answer.'; return; }
  recognition?.abort();
  recognition = new Recognition();
  recognition.lang = LANGS[lang()].locale;
  recognition.onresult = e => { $('heard').value = e.results[0][0].transcript; understand(); };
  recognition.onerror = e => { $('msg').textContent = `Speech failed (${e.error}). On most phones this needs internet.`; };
  recognition.start();
  $('msg').textContent = 'Listening…';
};

$('say').onclick = () => speak(field().ask[lang()]);
$('heard').onchange = understand;
$('lang').onchange = () => { recognition?.abort(); show(); };
$('ok').onclick = () => {
  const v = $('value').value.trim();
  if (!v) { $('msg').textContent = 'This field is empty.'; return; }
  recognition?.abort();
  form[field().id] = v;
  index++;
  show();
};
$('restart').onclick = () => { index = 0; form = {}; show(); };
let kick = () => {};
$('send').onclick = async () => {
  $('send').disabled = true;
  try {
    await save({ ...form, language: lang() });
    index = 0; form = {}; show(); kick();
  } finally { $('send').disabled = false; }
};

kick = startSync(n => $('status').textContent = n ? `${n} form(s) waiting to send` : 'Nothing waiting to send');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
show();
