const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { existsSync, mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const npmExec = process.env.npm_execpath;
const npm = (args, options) => npmExec
	? execFileSync(process.execPath, [npmExec, ...args], options)
	: execFileSync('npm', args, options);

test('the packed package ships declarations and supports ESM and CommonJS', (t) => {
	const cwd = mkdtempSync(join(tmpdir(), 'reshaper-'));
	t.after(() => rmSync(cwd, { recursive: true, force: true }));

	const tarball = npm([
		'pack', '--silent', '--ignore-scripts', '--offline', '--pack-destination', cwd
	], { cwd: join(__dirname, '..'), encoding: 'utf8' }).trim();
	writeFileSync(join(cwd, 'package.json'), '{}');
	npm(['install', '--offline', '--ignore-scripts', '--no-audit', './' + tarball], { cwd });
	const packageDir = join(cwd, 'node_modules', 'arabic-persian-reshaper');
	for (const file of ['index.d.ts', 'ArabicShaper.d.ts', 'PersianShaper.d.ts', 'charset.arabic.txt']) {
		assert.ok(existsSync(join(packageDir, file)), `Missing ${file}`);
	}
	assert.ok(!existsSync(join(packageDir, 'test')));

	execFileSync(process.execPath, ['--input-type=module', '-e', String.raw`
		import assert from 'node:assert/strict';
		import { createRequire } from 'node:module';
		import reshaper, { ArabicShaper, PersianShaper } from 'arabic-persian-reshaper';
		import { convertArabic } from 'arabic-persian-reshaper/ArabicShaper.js';
		import { convertArabicBack } from 'arabic-persian-reshaper/PersianShaper.js';

		const cjs = createRequire(import.meta.url)('arabic-persian-reshaper');
		assert.equal(reshaper, cjs);
		assert.equal(ArabicShaper, cjs.ArabicShaper);
		assert.equal(PersianShaper, cjs.PersianShaper);
		assert.equal(convertArabic, ArabicShaper.convertArabic);
		assert.equal(convertArabicBack, PersianShaper.convertArabicBack);
		assert.equal(ArabicShaper.convertArabic('\u0628'), '\uFE8F');
		assert.equal(PersianShaper.convertArabic('\u067E'), '\uFB56');
	`], { cwd });
});
