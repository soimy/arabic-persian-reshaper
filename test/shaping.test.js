const test = require('node:test');
const assert = require('node:assert');

const { ArabicShaper, PersianShaper } = require('../index.js');

const codePoints = (text) =>
	[...text].map((c) => c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' ');

const shape = (shaper, text) => codePoints(shaper.convertArabic(text));

test('a ZWJ between two letters joins both sides', () => {
	// U+200D is join-causing, so the letters on each side take their joined
	// forms and the joiner itself stays in the output.
	assert.equal(shape(ArabicShaper, '\u0628\u200D\u0628'), 'FE91 200D FE90');
});

test('a trailing ZWJ still joins the letter before it', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u200D'), 'FE91 200D');
});

test('a leading ZWJ joins the letter after it', () => {
	assert.equal(shape(ArabicShaper, '\u200D\u0628'), '200D FE90');
});

test('a ZWNJ still breaks the join', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u200C\u0628'), 'FE8F 200C FE8F');
});

test('a mark between lam and alef stays after the ligature', () => {
	// U+064E is transparent, so the lam and the alef still form one ligature,
	// and the mark belongs after it rather than being dropped.
	assert.equal(shape(ArabicShaper, '\u0644\u064E\u0627'), 'FEFB 064E');
});

test('lam and alef without a mark form the isolated ligature', () => {
	assert.equal(shape(ArabicShaper, '\u0644\u0627'), 'FEFB');
});

test('a ZWJ between lam and alef prevents the ligature', () => {
	// Unicode 23.2: ZWJ between two Arabic characters prevents ligature formation.
	// The lam and the alef keep their joined forms and the joiner stays between them.
	assert.equal(shape(ArabicShaper, '\u0644\u200D\u0627'), 'FEDF 200D FE8E');
	assert.equal(shape(PersianShaper, '\u0644\u200D\u0627'), 'FEDF 200D FE8E');
	assert.equal(
		codePoints(ArabicShaper.convertArabicBack(ArabicShaper.convertArabic('\u0644\u200D\u0627'))),
		'0644 200D 0627'
	);
});

test('a mark and a ZWJ between lam and alef still prevent the ligature', () => {
	assert.equal(shape(ArabicShaper, '\u0644\u064E\u200D\u0627'), 'FEDF 064E 200D FE8E');
	assert.equal(shape(PersianShaper, '\u0644\u064E\u200D\u0627'), 'FEDF 064E 200D FE8E');
});

test('a mark between two letters is kept', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u064E\u0628'), 'FE91 064E FE90');
});

test('tatweel joins on both sides', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u0640\u0628'), 'FE91 0640 FE90');
});

test('two letters take the initial and the final form', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u0628'), 'FE91 FE90');
});

test('alef maksura takes its final form', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u0649'), 'FE91 FEF0');
});

test('a word shapes through the ligature', () => {
	assert.equal(shape(ArabicShaper, '\u0633\u0644\u0627\u0645'), 'FEB3 FEFC FEE1');
});

test('the Persian shaper shares the same joining rules', () => {
	assert.equal(shape(PersianShaper, '\u067E\u067E'), 'FB58 FB57');
	assert.equal(shape(PersianShaper, '\u067E\u200D\u067E'), 'FB58 200D FB57');
});

test('a final Farsi yeh keeps its own final form', () => {
	// U+FBFD is ARABIC LETTER FARSI YEH FINAL FORM. The table used to point at the ALEF
	// MAKSURA final form here, which draws a dotless final yeh.
	assert.equal(shape(ArabicShaper, '\u0628\u06CC'), 'FE91 FBFD');
	assert.equal(shape(ArabicShaper, '\u06CC'), 'FBFC');
});

test('the two tables agree on the Farsi yeh', () => {
	assert.equal(shape(ArabicShaper, '\u0628\u06CC'), shape(PersianShaper, '\u0628\u06CC'));
});
