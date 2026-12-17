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

## What does not work without Wix

These need Wix's servers and are static pictures of themselves in this copy:

- The **contact form** (Contact page) and the **"Make a donation"** form on the home page
- **Booking / event registration** (Book Online, event pages, "Book Now")
- The map on the event pages still loads from Wix

The **PayPal "Donate" button** has been rebuilt as a standard PayPal form and works.

## Publishing on GitHub Pages (later)

1. Create a GitHub repository and push this folder to it.
2. Repository Settings → Pages → Deploy from branch → `main`, folder `/ (root)`.
3. To keep the domain, add a `CNAME` file containing `www.readingbooksinitiative.com`
   and point the domain's DNS at GitHub Pages (only once you are ready to leave Wix).
