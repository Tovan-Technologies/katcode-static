KATCODE — scroll-away header and dark-mode first-paint fix

Extract this archive into the katcode-ui project ROOT (not src/).
The archive contains only:
  src/construct-public.cjs
  src/extract-public.cjs
  src/_includes/fragments/js/public-header.js

BACK UP YOUR EXISTING FILES BEFORE REPLACING THEM.

BUILD ONLY (no extraction / formatting needed for this fix):
  cd "/home/thoyani/Tovan Technologies/katcode-ui"
  node src/script-runner.cjs build

Then hard-refresh Chrome/Brave with Ctrl+Shift+R.

Changes:
  1. Scroll up/down detection works independently of mobile menu readiness.
  2. Delegated hamburger click handling and full-screen menu remain intact.
  3. Shared theme script and page/header CSS load in <head>, before designer runtime.
  4. Dark system theme is applied before the first page paint, avoiding
     the light-coloured flash during page load.
  5. All five public pages still use the same header and theme.

Future re-extraction: updated extract-public.cjs reproduces the shared header
controller and CSS fix. The constructor fix preserves this at build time.

Note: Validated using an isolated Chromium test page constructed with the
actual shared-header markup and real generated CSS/JS. It has not been
validated against your local Eleventy build or server.
