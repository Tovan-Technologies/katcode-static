# KATCODE repository layout

`src/pages/<page>/` contains each Eleventy entry, its original markup and (where needed) its shell metadata. Public permalinks have not changed.

`src/rendering/` holds the Node.js constructors and shared head/compiled-controller helpers. `src/_includes/fragments/` holds shared HTML and CSS. `src/css/` contains page CSS; its published path remains `/css/`. `src/ts/` is the source of browser behaviour; Babel compiles it into `.build/public/js/`, served under `/assets/build/js/`.

`src/config/catalogue-endpoints.json` contains public endpoint configuration. Do not place credentials here. `src/assets/` holds local brand, image, video and font assets in named directories. Catalogue media will be integrated separately through R2. Run `npm run check:assets` to validate generated asset references. `src/static/` holds existing robots, sitemap and manifest source; these were not published by the previous Eleventy configuration and remain unpublished pending launch metadata review.

`scripts/build/` contains build preparation. `scripts/validation/` contains static/native/link/legal checks and route helpers. `tests/browser/` and `tests/services/` contain regression tests.

`.build/` is intermediate output and `_src/` is the Cloudflare Pages deployment directory. Existing `functions/`, if any, are untouched. No endpoint or Pages Function is introduced by this reorganisation.

Historical prototypes and obsolete extraction files are preserved under the migration's `.katcode-backups/restructure-*` directory, using original relative paths. The application/designer exports have not been moved. Older legal review documents in `docs/legal/` are historical and their installation commands must not be rerun.

Run `npm run build`, `npm run check:static`, `npm run check:legal`, `npm run test:services` and `npm run test:browser:headed` after changing the site.
