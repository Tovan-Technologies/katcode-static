KATCODE FINAL LEGAL INTEGRATION

Prerequisite: all three previous legal packages installed (Terms, Privacy, Cookies and Refunds). Run from the existing project root.

1. unzip -n "$HOME/Downloads/katcode-final-legal-integration.zip"
2. node src/apply-legal-final.cjs --dry-run
3. node src/apply-legal-final.cjs
4. npx eleventy --input=src --output=_src
5. node src/check-legal-final.cjs
6. node src/check-legal.cjs && node src/check-privacy.cjs && node src/check-remaining-legal.cjs
7. npx eleventy --serve --input=src --output=_src

If the dry run refuses an edited file, STOP and reconcile it. Do not force overwrite. The patch checks known original draft text (ignoring whitespace formatting), and stores exact backups of every changed file in a timestamped .katcode-backups/legal-final-* directory outside src. It is safe to rerun against unchanged installed final files. Source draft copies are also updated. The previous extractors still protect against overwriting manually edited/formatted output; do not rerun extraction merely to build the site.

Use --legal-only on check-legal-final.cjs only when intentionally testing the four legal routes without a full site build. The default validates shared footer links and browser titles on the four marketing pages too. Public-profile has its own footer and retains its existing learner-specific title. Unregistered titles are not rewritten. Old static src/terms and src/privacy folders are untouched.

Read LEGAL-PUBLICATION-CHECKLIST.md before publishing. All legal text is still draft; effective dates and unverified operating conditions are intentionally not invented. The newsletter stays in its existing disabled legal-page state. No new public legal pages, no CSS or global theme changes, and no changes to the public constructor or Eleventy configuration.
