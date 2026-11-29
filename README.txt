KATCODE — Terms of Use integration (V7)

Install at the katcode-ui project root (not inside src):
  unzip -n /path/to/katcode-legal-scripts.zip
  node src/extract-legal.cjs
  npx eleventy --input=src --output=_src
  node src/check-legal.cjs
  npx eleventy --serve --input=src --output=_src

Open http://localhost:8080/terms/ (or the URL printed by Eleventy).

The source files are legal-only extracts from the approved V7 preview;
no embedded fonts, duplicated header, footer or preview theme controller.
The extractor generates only five new files and refuses to overwrite edited
files. Do not rerun extraction after manually editing or formatting generated
files unless you deliberately reconcile those changes.

The legal constructor reads the current shared header, footer, fonts, theme
and header scripts/styles. The existing public-head transform adds the
favicon and browser title. No existing constructor/configuration is modified.
The current public theme is system-only. The reading surface is always light.

The shared footer is adapted in the rendered legal page only: the DCLogic
newsletter conditionals are replaced with their initial state, the input and
button are disabled and a truthful availability message is shown. Existing
footer source is untouched. Existing auth links and placeholder footer links
are intentionally not changed. The policy copy and dates remain drafts.

Tested extraction, constructor and head transform against the supplied source
snapshot, plus browser theme switching with stub font/header CSS (those two
files were not supplied). Full local Eleventy build and actual shared header
and footer appearance still require verification in your repository.
