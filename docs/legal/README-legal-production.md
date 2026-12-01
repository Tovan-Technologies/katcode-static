# KATCODE legal publication preparation

This add-on requires the three legal packages and the final legal integration package already applied. Run from the repository root on `dev`. It does not replace the shared layout, theme controller, CSS, fonts or existing public constructors/configuration.

```bash
node src/apply-legal-production.cjs --dry-run
node src/apply-legal-production.cjs
npx eleventy --input=src --output=_src
node src/check-legal-final.cjs
node src/check-legal.cjs
node src/check-privacy.cjs
node src/check-remaining-legal.cjs
node src/check-production-links.cjs
```

Use the established full build (`npm run build:site`) instead of the Eleventy-only command if already corrected to output `_src`. `--strict` on check-production-links fails on warnings too. Use it as a release gate when all planned routes and static fragment targets are available. The audit inspects the nine expected generated HTML files; dynamic DCLogic links, external availability, and browser behaviour need separate runtime checks. Unknown/ambiguous URLs are reported, not blindly rewritten. The source patch only changes known href destinations in the active header/footer and five public markup files; it does not edit legacy inactive fragments or embedded script strings. Real local fragments (including legal TOC links) are preserved. Future routes are reserved, not generated; they must be implemented or redirected before release. Social destinations are internal redirect routes pending verification of the actual accounts; do not invent handles. Authentication routes are proposed; wire them to the actual application. If public-profile uses a different permalink, adjust its audit file entry. No additional legal page is generated.

The documents display July 2026 as the original effective month and 29 November 2026 as the revision date; no specific July day was supplied. Remove the internal draft badge in rendering, not the design system. Do not imply the November revisions were in force in July. The patch synchronises the extraction source files and the earlier final patch data. It refuses to replace legal content with substantive local changes; back up and reconcile manually if needed. Backups are written outside src under .katcode-backups.

## Launch blockers to resolve before publishing or accepting purchases

- Verify the legal operator/responsible party, registered company details, physical and legal service address, phone, email, office-bearer details and any other required electronic-commerce disclosures. The existing footer names Tovan Technologies (Pty) Ltd; this alone does not establish all of those details. Publish them where required, including the privacy notice and commercial disclosures. Verify the Information Officer and a functioning privacy request channel. Implement /contact/ before legal publication. Do not publish a nonfunctional contact form.
- Verify POPIA processing inventory, purposes, lawful grounds, data sources, required fields, providers/recipients, international transfer safeguards, retention/deletion schedules, access controls and incident response. Confirm child eligibility and required authorisation. Make provider retention and AI secondary-use information available before AI processing. Confirm marketing consent/unsubscribe procedures.
- Audit actual cookies, storage, analytics, security and third-party scripts; disclose names, provider, purpose and lifetime as applicable. Implement consent/withdrawal where required. Current public theme code only reads the OS preference, so it does not itself set cookies.
- Approve the 50% semester-package offer conditions, eligible products/results, evidence, claim deadline and exclusions before promoting or selling it. Ensure checkout records the offer conditions. No offer is activated merely by policy text. Verify actual refund request handling, payment method and processing timelines. Respect mandatory consumer remedies and applicable cooling-off rights.
- Confirm the effective history and give any notices/consents necessary for the November revision. Have qualified South African legal counsel review all four policies against the actual services and business practices. Do not treat this package as a certification of compliance.
- Run clean checkout build, link audit, browser tests (desktop/mobile, light/dark, runtime links) and production endpoint checks. Make the contact, FAQ, about, authentication and any displayed social routes functional before release. Do not enable newsletter submission until connected.

## Legal references used for drafting

- POPIA (particularly sections 11, 14, 18–22, 23–24, 34–35, 69 and 72): https://lawlibrary.org.za/akn/za/act/2013/4/eng%402013-11-26
- Electronic Communications and Transactions Act (sections 42–44 and supplier disclosures): https://www.saflii.org/za/legis/consol_act/ecata2002427/
- Consumer Protection Act (including section 54): https://lawlibrary.org.za/akn/za/act/2008/68/eng%402015-03-13
- Information Regulator: https://inforegulator.org.za/
