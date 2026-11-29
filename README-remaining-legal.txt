KATCODE — Cookie Policy and Refund Policy add-on
Prerequisites: previous Terms and Privacy add-ons installed and extracted.
From project root:
  unzip -n "$HOME/Downloads/katcode-remaining-legal.zip"
  node src/extract-remaining-legal.cjs
  npx eleventy --input=src --output=_src
  node src/check-remaining-legal.cjs
  node src/check-legal.cjs
  node src/check-privacy.cjs
  npx eleventy --serve --input=src --output=_src
Routes: /cookies/ and /refunds/.
Only two existing scripts are patched: construct-legal.cjs (allowlist), and public-head-transform.cjs (refund title/route). Both are backed up before modification. Shared fragments remain unchanged. Extraction refuses to overwrite different generated content; do not rerun after formatting or editing unless you reconcile the sources.
Both policies are drafts. Confirm cookie inventory, providers, consent needs, refund eligibility/conditions, consumer rights, contact details and dates before publication. No refund guarantee is activated by this draft. Existing footer links and older Terms links are not modified in this add-on; link wiring is a separate step.
Tested with reconstructed source files; actual Eleventy build and visual checks are local tasks.
