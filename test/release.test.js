const test = require('node:test');
const assert = require('node:assert/strict');
const npmTag = require('../scripts/npm-tag');

test('release tags accept an optional v prefix and select the npm channel', () => {
	for (const prefix of ['', 'v']) {
		assert.equal(npmTag(prefix + '1.2.3', '1.2.3'), 'latest');
		assert.equal(npmTag(prefix + '1.2.3-beta', '1.2.3-beta'), 'beta');
		assert.equal(npmTag(prefix + '1.2.3-beta.0', '1.2.3-beta.0'), 'beta');
	}
});

test('a mismatched tag or unsupported version cannot publish to latest', () => {
	assert.throws(() => npmTag('v1.2.4', '1.2.3'), /does not match/);
	assert.throws(() => npmTag('v1.2.3', '1.2.3-beta.0'), /does not match/);
	for (const version of ['1.2', '01.2.3', '1.2.3-rc.1', '1.2.3-beta.01', '1.2.3+build']) {
		assert.throws(() => npmTag('v' + version, version), /Unsupported/);
	}
});
