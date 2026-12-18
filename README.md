# arabic-persian-reshaper

Convert Arabic and Persian letters to contextual Unicode presentation forms for
renderers that lack Arabic shaping. Text stays in logical order. The library
does not perform bidirectional layout and has no runtime dependencies.

## Usage

```sh
npm install arabic-persian-reshaper
```

```js
const { ArabicShaper, PersianShaper } = require('arabic-persian-reshaper');

const shaped = ArabicShaper.convertArabic('سلام'); // 'ﺳﻼﻡ'
ArabicShaper.convertArabicBack(shaped);             // 'سلام'
PersianShaper.convertArabic('فارسی');               // 'ﻓﺎﺭﺳﯽ'
```

ES modules can use named imports. TypeScript declarations are included.

```js
import { ArabicShaper, PersianShaper } from 'arabic-persian-reshaper';
```

Both shapers preserve unmapped characters. A zero-width joiner (U+200D)
joins adjacent letters while preventing a lam-alef ligature. A zero-width
non-joiner (U+200C) breaks the connection.

- `ArabicShaper` forms ligatures for لا, لآ, لأ and لإ. Alef maksura (ى) can
  join the following letter.
- `PersianShaper` forms a ligature only for لا. It keeps the other three
  combinations as joined letters. Alef maksura has only isolated and final forms.

`convertArabicBack` expands recognized ligatures and restores base letters.
Marks between lam and alef move after the ligature during shaping and remain
after the pair when expanded.

## Development

Use Node.js 22.12 or later for the release tooling. Run `npm ci` and `npm test`
to check shaping and install the packed module in a temporary directory.

## Publishing to npm

**One-time setup.** In the [npm package settings](https://www.npmjs.com/package/arabic-persian-reshaper/access),
add a [GitHub Actions trusted publisher](https://docs.npmjs.com/trusted-publishers/)
for `soimy/arabic-persian-reshaper` with workflow filename `npm-publish.yml`.
Leave the environment blank and allow direct `npm publish`. No npm token is needed.

From a clean, up-to-date `master`, preview the release and prepare **one** version.
The release command updates both package files and the changelog, commits them
and creates an annotated tag locally.

```sh
npm ci
npm test
npm run release -- --dry-run
npm run release                    # stable, based on Conventional Commits
# For a beta, replace the last command with npm run release -- --prerelease beta
```

Review the release commit and push it with its tag to start publication.

```sh
git show --stat HEAD
git push --atomic origin master "refs/tags/$(git describe --exact-match HEAD)"
```

The [publish workflow](.github/workflows/npm-publish.yml) runs the test suite
on Node.js 22, 24 and 26, including installation of the packed package.
The new tag must match `package.json` exactly, with an optional `v` prefix.
Stable versions such as `v1.2.3` publish to `latest`. Versions such as
`v1.2.3-beta.0` publish to `beta`. Other prerelease formats are rejected.
Only the publish job receives OIDC permission. Check the
[Actions run](https://github.com/soimy/arabic-persian-reshaper/actions/workflows/npm-publish.yml)
and `npm view arabic-persian-reshaper dist-tags --registry=https://registry.npmjs.org/`.

Thanks to [Alex Clay](https://github.com/alex-clay/arabic-persian-reshaper)
for Arabic support and the bundled `charset.arabic.txt` font-generation sample.
