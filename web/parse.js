// Turns a spoken answer (as text) into an English form value. No translation model:
// the app asks one field at a time, so it already knows what kind of answer to expect.

// ---------- Numbers ----------
const list = s => s.trim().split(/\s+/);
const table = (words, start = 0, step = 1) =>
  Object.fromEntries(list(words).map((w, i) => [w, start + i * step]));

const hi = {
  ...table(`शून्य एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस
    बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस
    तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस
    चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास
    पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ
    साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर
    सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी
    अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी
    नब्बे इक्यानवे बानवे तिरानवे चौरानवे पंचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे`),
  'पाँच': 5, 'छः': 6,
};

// Dravidian tens+unit compounds are fused (ಇಪ್ಪತ್ತು + ಐದು = ಇಪ್ಪತ್ತೈದು), so generate them.
function compounds(tens, units, { vowels, link }) {
  const out = {};
  for (const [t, tv] of Object.entries(tens))
    for (const [u, uv] of Object.entries(units)) {
      if (uv < 1 || uv > 9) continue;
      const stem = t.slice(0, -1); // drop the final u vowel sign
      const first = u[0];
      if (first in vowels) out[stem + vowels[first] + u.slice(1)] = tv + uv;
      else for (const l of link) out[stem + l + u] = tv + uv;
      out[t + u] = tv + uv;
    }
  return out;
}

const knUnits = table('ಸೊನ್ನೆ ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು ಹತ್ತು ಹನ್ನೊಂದು ಹನ್ನೆರಡು ಹದಿಮೂರು ಹದಿನಾಲ್ಕು ಹದಿನೈದು ಹದಿನಾರು ಹದಿನೇಳು ಹದಿನೆಂಟು ಹತ್ತೊಂಬತ್ತು');
const knTens = table('ಇಪ್ಪತ್ತು ಮೂವತ್ತು ನಲವತ್ತು ಐವತ್ತು ಅರವತ್ತು ಎಪ್ಪತ್ತು ಎಂಬತ್ತು ತೊಂಬತ್ತು', 20, 10);
const kn = { ...knUnits, ...knTens, ...compounds(knTens, knUnits, {
  vowels: { 'ಒ': 'ೊ', 'ಎ': 'ೆ', 'ಐ': 'ೈ', 'ಆ': 'ಾ', 'ಏ': 'ೇ' }, link: [''] }) };

const taUnits = table('பூஜ்யம் ஒன்று இரண்டு மூன்று நான்கு ஐந்து ஆறு ஏழு எட்டு ஒன்பது பத்து பதினொன்று பன்னிரண்டு பதிமூன்று பதினான்கு பதினைந்து பதினாறு பதினேழு பதினெட்டு பத்தொன்பது');
const taTens = table('இருபது முப்பது நாற்பது ஐம்பது அறுபது எழுபது எண்பது தொண்ணூறு', 20, 10);
const taTensJoin = table('இருபத்து முப்பத்து நாற்பத்து ஐம்பத்து அறுபத்து எழுபத்து எண்பத்து', 20, 10);
const ta = { ...taUnits, ...taTens, ...taTensJoin, ...compounds(taTensJoin, taUnits, {
  vowels: { 'ஒ': 'ொ', 'இ': 'ி', 'ஐ': 'ை', 'ஆ': 'ா', 'ஏ': 'ே', 'எ': 'ெ' }, link: [''] }) };

const teUnits = table('సున్నా ఒకటి రెండు మూడు నాలుగు ఐదు ఆరు ఏడు ఎనిమిది తొమ్మిది పది పదకొండు పన్నెండు పదమూడు పద్నాలుగు పదిహేను పదహారు పదిహేడు పద్దెనిమిది పంతొమ్మిది');
const teTens = table('ఇరవై ముప్పై నలభై యాభై అరవై డెబ్బై ఎనభై తొంభై', 20, 10);
const te = { ...teUnits, ...teTens, 'ఒక': 1 }; // Telugu says "ఇరవై ఐదు" as two words

const LANGS = {
  hi: {
    name: 'हिन्दी', locale: 'hi-IN', numbers: hi,
    scales: { 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'लाख': 100000 },
    fractions: { 'डेढ़': 1.5, 'ढाई': 2.5, 'आधा': 0.5 },
    plusHalf: ['साढ़े'],
    units: { acre: ['एकड़'], gunta: ['गुंठा', 'गुंटा'], hectare: ['हेक्टेयर'] },
    crops: { Paddy: ['धान', 'चावल'], Wheat: ['गेहूं', 'गेहूँ'], Maize: ['मक्का'], Sugarcane: ['गन्ना'], Cotton: ['कपास'], Ragi: ['रागी'], Groundnut: ['मूंगफली'] },
    yes: ['हाँ', 'हां', 'सही'], no: ['नहीं', 'गलत'],
  },
  kn: {
    name: 'ಕನ್ನಡ', locale: 'kn-IN', numbers: kn,
    scales: { 'ನೂರು': 100, 'ಸಾವಿರ': 1000, 'ಲಕ್ಷ': 100000 },
    fractions: { 'ಅರ್ಧ': 0.5, 'ಒಂದೂವರೆ': 1.5, 'ಎರಡೂವರೆ': 2.5, 'ಮೂರೂವರೆ': 3.5, 'ನಾಲ್ಕೂವರೆ': 4.5, 'ಐದೂವರೆ': 5.5 },
    plusHalf: [],
    units: { acre: ['ಎಕರೆ'], gunta: ['ಗುಂಟೆ'], hectare: ['ಹೆಕ್ಟೇರ್'] },
    crops: { Paddy: ['ಭತ್ತ'], Wheat: ['ಗೋಧಿ'], Maize: ['ಮೆಕ್ಕೆಜೋಳ'], Sugarcane: ['ಕಬ್ಬು'], Cotton: ['ಹತ್ತಿ'], Ragi: ['ರಾಗಿ'], Groundnut: ['ಕಡಲೆಕಾಯಿ', 'ಶೇಂಗಾ'] },
    yes: ['ಹೌದು', 'ಸರಿ'], no: ['ಇಲ್ಲ', 'ತಪ್ಪು'],
  },
  ta: {
    name: 'தமிழ்', locale: 'ta-IN', numbers: ta,
    scales: { 'நூறு': 100, 'ஆயிரம்': 1000, 'லட்சம்': 100000 },
    fractions: { 'அரை': 0.5, 'ஒன்றரை': 1.5, 'இரண்டரை': 2.5, 'மூன்றரை': 3.5, 'நான்கரை': 4.5, 'ஐந்தரை': 5.5 },
    plusHalf: [],
    units: { acre: ['ஏக்கர்'], gunta: ['குண்டா'], hectare: ['ஹெக்டேர்'] },
    crops: { Paddy: ['நெல்'], Wheat: ['கோதுமை'], Maize: ['மக்காச்சோளம்'], Sugarcane: ['கரும்பு'], Cotton: ['பருத்தி'], Ragi: ['ராகி', 'கேழ்வரகு'], Groundnut: ['நிலக்கடலை', 'வேர்க்கடலை'] },
    yes: ['ஆம்', 'ஆமாம்', 'சரி'], no: ['இல்லை', 'தவறு'],
  },
  te: {
    name: 'తెలుగు', locale: 'te-IN', numbers: te,
    scales: { 'వంద': 100, 'నూరు': 100, 'వెయ్యి': 1000, 'వేలు': 1000, 'లక్ష': 100000 },
    fractions: { 'అర': 0.5, 'ఒకటిన్నర': 1.5, 'రెండున్నర': 2.5, 'మూడున్నర': 3.5, 'నాలుగున్నర': 4.5, 'ఐదున్నర': 5.5 },
    plusHalf: [],
    units: { acre: ['ఎకరం', 'ఎకరాలు', 'ఎకరా'], gunta: ['గుంట'], hectare: ['హెక్టారు'] },
    crops: { Paddy: ['వరి'], Wheat: ['గోధుమ'], Maize: ['మొక్కజొన్న'], Sugarcane: ['చెరకు'], Cotton: ['పత్తి'], Ragi: ['రాగి'], Groundnut: ['వేరుశనగ'] },
    yes: ['అవును', 'సరే'], no: ['కాదు', 'లేదు', 'తప్పు'],
  },
};

const norm = s => s.normalize('NFC').replace(/[‌‍]/g, '');
const asciiDigits = s => s.replace(/[०-९௦-௯౦-౯೦-೯]/g,
  c => String((c.charCodeAt(0) - 0x66) % 16));
const tokens = s => asciiDigits(norm(s)).replace(/(\d),(?=\d)/g, '$1')
  .split(/[\s,;!?।]+|\.(?!\d)/).filter(Boolean);
const lookup = (map, key) => {
  for (const [k, v] of Object.entries(map)) if (norm(k) === key) return v;
  return undefined;
};

// Returns a number, or null if any word is not understood (never guess).
export function parseNumber(text, lang, ignore = []) {
  const L = LANGS[lang];
  const skip = new Set(ignore.map(norm));
  let total = 0, current = 0, seen = false, half = false, last = null;
  for (const t of tokens(text)) {
    if (skip.has(t)) continue;
    if (L.plusHalf.map(norm).includes(t)) { half = true; continue; }
    const scale = lookup(L.scales, t);
    if (scale !== undefined) {
      if (scale === 100) current = (current || 1) * 100;
      else { total += (current || 1) * scale; current = 0; }
      seen = true; last = 'scale'; continue;
    }
    const value = /^\d+(\.\d+)?$/.test(t) ? Number(t) : lookup(L.fractions, t) ?? lookup(L.numbers, t);
    if (value === undefined) return null;
    // "two three" is ambiguous; only "twenty five" or "hundred five" may add.
    if (last === 'num' && !(current % 100 >= 20 && current % 10 === 0 && value < 10)) return null;
    current += value; seen = true; last = 'num';
  }
  if (!seen) return null;
  return total + current + (half ? 0.5 : 0);
}

// Digit-by-digit answers: phone and survey numbers.
export function parseDigits(text, lang) {
  let out = '';
  for (const t of tokens(text)) {
    if (/^[\d/-]+$/.test(t)) { out += t; continue; }
    const v = lookup(LANGS[lang].numbers, t);
    if (v === undefined) return null;
    out += v;
  }
  return out || null;
}

export function parseArea(text, lang) {
  let unit = null;
  const rest = [];
  for (const t of tokens(text)) {
    const hit = Object.entries(LANGS[lang].units).find(([, ws]) => ws.map(norm).includes(t));
    if (!hit) { rest.push(t); continue; }
    if (unit) return null; // "2 acres 10 guntas" is not supported yet
    unit = hit[0];
  }
  const n = parseNumber(rest.join(' '), lang);
  return n === null || !unit ? null : `${n} ${unit}${n === 1 ? '' : 's'}`;
}

export function parseCrop(text, lang) {
  const found = Object.entries(LANGS[lang].crops)
    .filter(([, ws]) => tokens(text).some(t => ws.map(norm).includes(t)));
  return found.length === 1 ? found[0][0] : null;
}

// ---------- Names: transliterate, never translate ----------
// The major Indic Unicode blocks share one layout, so a single offset table covers them.
const VOWEL = { 0x05:'a',0x06:'aa',0x07:'i',0x08:'ee',0x09:'u',0x0a:'oo',0x0b:'ri',0x0e:'e',0x0f:'e',0x10:'ai',0x12:'o',0x13:'o',0x14:'au' };
const MATRA = { 0x3e:'a',0x3f:'i',0x40:'ee',0x41:'u',0x42:'oo',0x43:'ri',0x46:'e',0x47:'e',0x48:'ai',0x4a:'o',0x4b:'o',0x4c:'au' };
const CONS = { 0x15:'k',0x16:'kh',0x17:'g',0x18:'gh',0x19:'ng',0x1a:'ch',0x1b:'chh',0x1c:'j',0x1d:'jh',0x1e:'ny',0x1f:'t',0x20:'th',0x21:'d',0x22:'dh',0x23:'n',0x24:'t',0x25:'th',0x26:'d',0x27:'dh',0x28:'n',0x29:'n',0x2a:'p',0x2b:'ph',0x2c:'b',0x2d:'bh',0x2e:'m',0x2f:'y',0x30:'r',0x31:'r',0x32:'l',0x33:'l',0x34:'zh',0x35:'v',0x36:'sh',0x37:'sh',0x38:'s',0x39:'h' };

export function transliterate(text) {
  const word = w => {
    let out = '', pending = false, devanagari = false;
    for (const ch of norm(w)) {
      const cp = ch.codePointAt(0);
      if (cp < 0x900 || cp > 0xd7f) { out += (pending ? 'a' : '') + ch; pending = false; continue; }
      devanagari ||= cp < 0x980;
      const o = cp % 0x80;
      if (CONS[o]) { out += (pending ? 'a' : '') + CONS[o]; pending = true; }
      else if (MATRA[o]) { out += MATRA[o]; pending = false; }
      else if (o === 0x4d) pending = false;
      else if (VOWEL[o]) { out += (pending ? 'a' : '') + VOWEL[o]; pending = false; }
      else if (o === 0x01 || o === 0x02) { out += (pending ? 'a' : '') + 'n'; pending = false; }
    }
    // Hindi drops the final inherent vowel (राम = Ram); Dravidian languages keep it.
    if (pending && !devanagari) out += 'a';
    return out.charAt(0).toUpperCase() + out.slice(1);
  };
  return text.trim().split(/\s+/).map(word).join(' ') || null;
}

export function parseYesNo(text, lang) {
  const t = tokens(text), L = LANGS[lang];
  const no = t.some(x => L.no.map(norm).includes(x));
  const yes = t.some(x => L.yes.map(norm).includes(x));
  return no ? false : yes ? true : null;
}

export function parseField(type, text, lang) {
  if (type === 'name') return transliterate(text);
  if (type === 'area') return parseArea(text, lang);
  if (type === 'crop') return parseCrop(text, lang);
  if (type === 'phone') {
    const d = parseDigits(text, lang);
    return d && /^[6-9]\d{9}$/.test(d) ? d : null;
  }
  if (type === 'survey') return parseDigits(text, lang);
  if (type === 'amount') {
    const n = parseNumber(text, lang, ['रुपये', 'ರೂಪಾಯಿ', 'ரூபாய்', 'రూపాయలు']);
    return n ? String(n) : null;
  }
  return null;
}

export { LANGS };
