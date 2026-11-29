# KATCODE shared public `<head>` — source preserving

This package adds a shared `<head>` wrapper to the **final Eleventy HTML** while keeping the original per-page content **inside the same order**. It sets one favicon for every existing public page and per-page browser titles. No SEO/GEO changes, and no changes to the extraction pipeline's HTML/CSS/JS/header/mobile menu/theme.

## Files created by the installer

- `src/_includes/fragments/html/public-head.html` — shared wrapper with an original-head slot and one favicon reference.
- `src/public-head-transform.cjs` — output-only title/head transform for known public routes; skips unrelated routes and non-HTML output.
- `src/assets/katcode/favicon.svg` — derives its symbol directly from the **current shared header logo SVG**, instead of inventing a different logo. If an SVG already exists at this path, it is **preserved**.
- A **small marked** block inside `eleventy.config.js`, which registers the transform and copies the icon if `src/assets` is not already passed through.
- The original configuration backup: `eleventy.config.js.before-public-head-v1.bak`.

## Installation

Unzip `katcode-shared-head-package.zip` into the `katcode-ui` project root, keeping the package folder. From the project root:

```bash
node katcode-shared-head-package/install-shared-head.cjs --check
node katcode-shared-head-package/install-shared-head.cjs --apply
node src/script-runner.cjs build
node katcode-shared-head-package/verify-shared-head.cjs
```

`--check` is read-only, `--apply` is guarded and repeatable. The installer refuses to overwrite an existing different shared-head fragment or helper file. It doesn't edit your `extract-public.cjs`, `construct-public.cjs`, the source `KATCODE.html`, `src/*markup*`, or JS/CSS files.

## Page title defaults

- `/` — KATCODE — Logic Precedes Code
- `/learn/` — Courses — KATCODE
- `/projects/` — Projects — KATCODE
- `/hackathons/` — Hackathons — KATCODE
- `/about/` — About — KATCODE
- `/pricing/` — Pricing — KATCODE
- `/contact/` — Contact — KATCODE
- `/privacy/` — Privacy Policy — KATCODE
- `/terms/` — Terms of Use — KATCODE
- `/policies/` — Platform Policies — KATCODE
- `/cookies/` — Cookie Policy — KATCODE
- `/accessibility/` — Accessibility — KATCODE

`/public-profile/` keeps its original dynamic title.

## Regression and rollback

Tested in isolation against the **original public-page `<head>` blocks** extracted from `KATCODE.html` and eight additional route templates, with the source `<head>` content checked for unaltered tag order (title text excepted). Confirmed the favicon and title occur once, unrelated routes are untouched, and applying the installer twice makes no duplicate changes. The full local site build must still be run on your machine because this package cannot access your local Ubuntu working tree.

To roll back, first restore **only the shared-head marked config block**, or restore the backup **only if no other config changes have happened since**. Remove the newly created `src/public-head-transform.cjs` and `src/_includes/fragments/html/public-head.html`. Do not delete `src/assets/katcode/favicon.svg` if you have since replaced or reused it.
