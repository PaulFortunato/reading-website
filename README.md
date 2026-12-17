# The Reading Books Initiative — static copy

A static copy of https://www.readingbooksinitiative.com (originally built on Wix),
ready to be hosted on GitHub Pages. No build step: every page is a plain `index.html`.

## Layout

- `index.html`, `about-us/`, `blog/` … — one folder per page, same paths as the Wix site
- `css/` — Wix's stylesheets (downloaded) plus `static-fixes.css`
- `js/site.js` — small script that replaces the bits of Wix's runtime still needed
  (About Us dropdown, fade-in animations). Pages still read fine with JavaScript off.
- `assets/` — images, fonts and icons
- `tools/` — the scripts that produced this copy (`update.sh` re-captures the live site)
- `.nojekyll` — tells GitHub Pages to serve the files as-is

## What replaces Wix's services

- **Contact form** (Contact page): opens the visitor's email app with a message to
  admin@readingbooksinitiative.com, pre-filled from the form.
- **"Make a donation"** box (home page) and the **PayPal "Donate" button**: send donors to
  PayPal (one-time gift, or a yearly gift as a PayPal subscription).
- **Booking**: Wix's booking system is gone. The 2025 booking pages stay up; their buttons
  now lead to the Activities & Events page, where people register by email.
- The map on the event pages still loads from Wix.

## Phones

Wix served phones a separate mobile site, which this copy does not have. The pages use the
device's width, and the "Phones and small tablets" section of `css/static-fixes.css`
stacks Wix's desktop grid into one column below 760px.

## Editing

The HTML files are now the master copy. `tools/update.sh` re-captures the old Wix site, so
running it would overwrite later edits (such as the event listings). Site-wide repairs live in
`tools/post-fix.pl` (safe to re-run), `css/static-fixes.css` and `js/site.js`; keep the copies
in `tools/` the same as the ones in `css/` and `js/`.

## Publishing on GitHub Pages (later)

1. Create a GitHub repository and push this folder to it.
2. Repository Settings → Pages → Deploy from branch → `main`, folder `/ (root)`.
3. To keep the domain, add a `CNAME` file containing `www.readingbooksinitiative.com`
   and point the domain's DNS at GitHub Pages (only once you are ready to leave Wix).
