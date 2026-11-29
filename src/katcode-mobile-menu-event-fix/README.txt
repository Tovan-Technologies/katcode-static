KATCODE – mobile hamburger event-wiring fix

This patch updates ONLY the shared public header controller and how it is loaded.
It keeps current markup, colours, animations, header CSS and page-specific logic.

INSTALL:
1. Copy the contents of this ZIP into the katcode-ui project root,
   preserving the src/ directory structure. Overwrite the three files listed below.
2. From the project root run:
   node src/script-runner.cjs build
3. Hard-refresh your browser (Ctrl+Shift+R).

FILES:
  src/_includes/fragments/js/public-header.js   (immediate working fix)
  src/construct-public.cjs                        (loads controller early in head)
  src/extract-public.cjs                          (persists fix for future re-extractions)

The original source KATCODE.html is not changed. No re-extraction is needed
for this patch.

SMOKE TEST (Browser Developer Tools console):
  window.__KATCODE_PUBLIC_MENU_BOUND__
  // should be true
  document.querySelector('[data-kc-menu]')?.click()
  document.querySelector('[data-kc-public-shell]')?.classList.contains('kc-menu-open')
  // should be true on mobile viewport widths <= 1000px

If this still does not open on your actual local site, capture any console errors
and the generated _site/index.html plus _site/learn/index.html so that we can
diagnose the real build rather than make further assumptions.
