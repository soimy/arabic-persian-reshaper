function npmTag(tag, version) {
	if (tag !== version && tag !== `v${version}`) {
		throw new Error(`Git tag ${tag} does not match package.json version ${version}`);
	}
	const match = /^\d+\.\d+\.\d+(?:-(beta)(?:\.\d+)?)?$/.exec(version);
	if (!match || /(^|\.)0\d/.test(version)) {
		throw new Error(`Unsupported release version: ${version}`);
	}
	return match[1] || 'latest';
}

module.exports = npmTag;

if (require.main === module) {
	console.log(npmTag(process.env.GITHUB_REF_NAME, require('../package.json').version));
}
