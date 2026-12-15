import test from 'node:test';
import assert from 'node:assert/strict';
import { parseField, parseNumber, parseYesNo, LANGS } from '../web/parse.js';
import { FIELDS } from '../web/fields.js';

const cases = [
  ['area', 'ढाई एकड़', 'hi', '2.5 acres'],
  ['area', 'साढ़े तीन एकड़', 'hi', '3.5 acres'],
  ['area', 'ಎರಡೂವರೆ ಎಕರೆ', 'kn', '2.5 acres'],
  ['area', 'இரண்டரை ஏக்கர்', 'ta', '2.5 acres'],
  ['area', 'రెండున్నర ఎకరాలు', 'te', '2.5 acres'],
  ['crop', 'धान', 'hi', 'Paddy'],
  ['crop', 'ಭತ್ತ', 'kn', 'Paddy'],
  ['crop', 'நெல்', 'ta', 'Paddy'],
  ['crop', 'వరి', 'te', 'Paddy'],
  ['amount', 'पचास हज़ार रुपये', 'hi', '50000'],
  ['amount', 'ಇಪ್ಪತ್ತೈದು ಸಾವಿರ', 'kn', '25000'],
  ['amount', 'இருபத்தைந்து ஆயிரம்', 'ta', '25000'],
  ['amount', 'ఇరవై ఐదు వేలు', 'te', '25000'],
  ['survey', '१२३', 'hi', '123'],
  ['phone', 'ಒಂಬತ್ತು ಎಂಟು ಏಳು ಆರು ಐದು ನಾಲ್ಕು ಮೂರು ಎರಡು ಒಂದು ಸೊನ್ನೆ', 'kn', '9876543210'],
  ['name', 'राम कुमार', 'hi', 'Ram Kumar'],
  ['name', 'ರಮೇಶ', 'kn', 'Ramesha'],
];

for (const [type, said, lang, want] of cases)
  test(`${lang} ${type}: ${said}`, () => assert.equal(parseField(type, said, lang), want));

test('refuses to guess', () => {
  assert.equal(parseNumber('दो तीन', 'hi'), null);
  assert.equal(parseField('area', 'दो', 'hi'), null);
  assert.equal(parseField('crop', 'धान गेहूं', 'hi'), null);
  assert.equal(parseField('phone', '12345', 'kn'), null);
});

test('yes and no', () => {
  assert.equal(parseYesNo('ಹೌದು', 'kn'), true);
  assert.equal(parseYesNo('नहीं', 'hi'), false);
});

test('every field has a prompt in every language', () => {
  for (const f of FIELDS) for (const l of Object.keys(LANGS)) assert.ok(f.ask[l], `${f.id} ${l}`);
});
