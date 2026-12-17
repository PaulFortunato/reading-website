# Website rules

Rules for anyone (a person or an AI agent) working on this reading website, which is hosted locally on this machine. Follow them on every task.

## Scope

- Work only inside this project folder. Do not read, write or delete files elsewhere, except the session scratchpad for temporary files.
- Keep the site static and simple unless the user asks otherwise: plain HTML, CSS and JavaScript, no build step, no framework.
- Do not add dependencies, package managers, CDNs or external services without asking first.

## Running the site

- The site is served on localhost only. Never bind a server to `0.0.0.0` or expose it to the network, and never deploy or upload it anywhere.
- Start the dev server through the preview tools and `.claude/launch.json`, not with a bare shell command. Keep the server's root pointed at this project folder.
- Use one fixed port (8765 by default). If it is busy, say so rather than silently picking another.
- Stop only servers you started.



## File layout

- `index.html` at the root is the home page.
- Put styles in `css/`, scripts in `js/`, images and fonts in `assets/`.
- Use relative links (`css/site.css`, not `/Users/...` or `http://localhost:8765/...`) so the site works from any folder or port.
- Use lowercase, hyphenated file names (`reading-list.html`).

## Code standards

- Valid, semantic HTML5: one `<h1>` per page, headings in order, `<main>`, `<nav>`, `<header>`, `<footer>` where they fit.
- Every page has `<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="utf-8">`, a viewport meta tag and a real `<title>`.
- Readable by default: body text at least 16px, line length around 60–75 characters, line height about 1.5, good color contrast (WCAG AA).
- Pages must work on phone and desktop widths. Test at 375px and around 1280px.
- Every image has meaningful `alt` text (or `alt=""` if decorative).
- Pages must work with JavaScript turned off where reasonable; scripts enhance, they don't gate content.
- No inline `onclick`-style handlers; attach listeners in `js/`.
- Keep CSS in a shared stylesheet rather than repeated `style=""` attributes.

## Content

- Do not copy copyrighted text (books, articles, lyrics) into the site. Use short quotes with attribution, summaries, or placeholder text.
- Do not put personal data, passwords, API keys or tokens in any file.

## Before you say a change is done

1. Reload the page in the preview and check the console for errors and the network panel for 404s.
2. Click through every link you added or changed.
3. Check the layout at phone and desktop widths.
4. Report what you changed (with file paths) and what you verified. If something could not be checked, say so plainly.

## Safety

- Before overwriting or deleting a file, look at it first; ask before deleting anything you did not create.
- Do not commit, push or publish unless the user asks.
