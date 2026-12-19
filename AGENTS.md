# Website rules

Rules for anyone (a person or an AI agent) working on The Reading Books Initiative website
in this folder. Follow them on every task.

## Who you are helping

- The site owner is not a web designer or programmer. They will describe changes in everyday
  words ("add the March reading", "the date is wrong", "make this bigger"). Turn that into the
  right edit yourself; do not ask them to edit HTML, run commands or pick CSS values.
- Talk in plain language. Say what changed on the page ("the January 7 event now shows under
  Past Events"), not which tags or classes you touched. Give file paths only as a short list at
  the end.
- Make the routine design decisions yourself (spacing, layout, which existing style to reuse)
  and keep new things looking like what is already on the site. Ask only about content you
  cannot know: dates, times, places, prices, wording, who to contact.
- If a request is missing something needed (for example an event with no time), ask for it in
  one short question listing everything missing, rather than guessing. Never invent event
  details, prices, addresses or contact information.
- After a visible change, show a screenshot of the result so they can see it without opening
  anything.
- The owner thinks of saving in two ways: **save locally** (on this computer only) and **publish
  website** (which updates the live website). Never use the words "commit", "push", "branch"
  or "merge" with them. See Publishing for what each one means and when to ask.

## Map of the site

Every page is a folder with an `index.html` inside. The folder names come from the old Wix
site and are not obvious:

| What the owner calls it | File |
| --- | --- |
| Home page | `index.html` |
| About Us | `about-us/index.html` |
| Paul Fortunato (bio page) | `about-5/index.html` |
| **Activities & Events** (where events are listed) | `copy-of-activities/index.html` |
| Podcasts | `blog/index.html` |
| Suggested Reading List | `reading-list/index.html` |
| Contact | `contact-8/index.html` |
| Donation thank-you page | `donation-thank-you-page/index.html` |
| Old Wix event pages (2025, archived) | `event-list/`, `event-details/…`, `service-page/…`, `book-online/` |

- The pages are Wix exports: very long, mostly machine-generated HTML. Do not reformat,
  tidy or rewrite that markup. Change only the small section you need. Search for the visible
  text (for example the event title) to find the right spot.
- The menu is copied into every page. A new page, or a renamed menu item, means editing the
  menu in every `index.html`.
- Shared styles: `css/static-fixes.css` (repairs and phone layout), `css/modern.css` (the
  current look), `css/activities.css` (the event cards), `css/reading-list.css`. The numbered
  `css/*.css` files are Wix's own; do not edit them.
- `js/site.js` adds the menu dropdown, fade-in effects and the "copy email address" note on
  email buttons. Keep `tools/site.js` and `tools/static-fixes.css` identical to the copies in
  `js/` and `css/` when you change those.
- Never run `tools/update.sh`: it re-downloads the old Wix site and would wipe out later edits.

## Updating events (the most common task)

All current events live on the **Activities & Events** page, `copy-of-activities/index.html`,
in hand-written cards styled by `css/activities.css`. There are two sections:

1. **Upcoming Events** (`<section … aria-labelledby="act-upcoming">`): one large featured card,
   `<article class="act-card act-featured">`, for the next event.
2. **Past Events** (`<section … aria-labelledby="act-past">`): a list, `<ul class="act-past">`,
   of smaller cards, `<article class="act-card act-event">`, **most recent first**.

### Information to collect for an event

Title, date, start and end time, place (name and street address), cost (or "Free"), how to
register (usually by email), and any notes (food, co-sponsor, "Co-Ed", what to read first).
Optional: a short label such as "Play reading" or "A Theatrical Reading", an author line, and
a photo. If any of the required items are missing, ask for them before editing.

### Adding a new upcoming event

- Copy the existing featured card and change its contents. Keep the same structure: the date
  block (`act-date__month` as a three-letter month, `act-date__day`, `act-date__year`), the
  `act-tag` label ("Next event"), an `<h3>` title, and the `act-facts` list with **When**,
  **Where** and **Cost** lines (leave out a line only if it truly does not apply).
- Write the full date with the weekday in **When**, for example
  "Thursday, January 7, 2027, 7:15 – 9:00 PM". Check the weekday is correct for that date.
- The "Email to join" button is a `mailto:` link. Put the event in the subject, URL-encoded,
  for example `?subject=March%2012%20play%20reading`.
- If there is more than one upcoming event, keep the soonest one as the featured card and
  add the later ones below it as `act-event` cards inside the same section, soonest first.
- If no events are scheduled, replace the featured card with a short note such as "More
  readings coming soon. To hear about the next one, email admin@readingbooksinitiative.com."

### Moving an event to Past Events once it has happened

- Turn its featured card into an `act-event` card (copy an existing past card for the layout,
  including the small photo and the day-month-year date), and put it at the **top** of the
  Past Events list.
- In past cards, drop the "Email to join" button and any "register by" wording that no
  longer makes sense; keep the title, date, place and a short description.
- Then promote the next upcoming event to the featured card, or show the "coming soon" note.
- Today's date is in your context. When the owner asks for any event change, also check
  whether an "upcoming" event is already in the past and offer to move it.

### Photos for events

- Save images in `assets/` with a lowercase, hyphenated name (`2027-03-hamlet-reading.jpg`).
  Past cards show the photo small (120×120), so a square image around 400–600px is plenty;
  keep files under about 300 KB.
- Write `alt` text that says what the photo shows. If no photo is given, reuse one of the
  book or library images already used on the page.

### Elsewhere on the site

- The home page and About Us page do not list specific events, but they point people to the
  Activities & Events page. If the owner mentions a page that should also show the event,
  update that page the same way.
- Leave the 2025 Wix event pages (`event-details/`, `service-page/`, `event-list/`,
  `book-online/`) alone unless asked; they are an archive.

## Running the site locally

- Preview the site through the preview tools and `.claude/launch.json` (server name
  `reading-website`, port 8765), not with a bare shell command. The Activities page is at
  `http://localhost:8765/copy-of-activities/`.
- Serve on localhost only. Never bind a server to `0.0.0.0` or expose it to the network.
- Use one fixed port (8765). If it is busy, say so rather than silently picking another.
- Stop only servers you started.

## Publishing (saving locally and publishing the website)

The owner does not use the words "commit" or "push". Use their words, never the git terms,
when talking to them:

| The owner says | What it means | What you do |
| --- | --- | --- |
| **Save locally** (or "save a version", "keep this") | Keep a saved checkpoint of the change on this computer only. The public website does not change. | Commit the files for that change with a plain-English message. Do not push. |
| **Publish website** (or "publish", "put it online", "update the site", "save to GitHub") | Send the saved change to GitHub, which updates the public website a few minutes later. | Commit if not already done, push to `main`, then check the live page. |

- The live site, booksinitiative.com (the domain in `CNAME`), is served by GitHub Pages from the `main`
  branch of the GitHub repository in `origin`. Editing a file here changes only this computer;
  the public site changes only when the change is published (pushed to `main`).
- Do not save locally or publish the website unless the owner asks in this conversation. When a change
  is done and checked, ask in one plain question, for example: "Do you want to save this on
  your computer only, or publish the website so it shows online?"
- Saving locally: include only the files for that change, with a short plain-English message
  describing what changed on the site.
- Publishing the website: make sure the change ends up on `main` (if you are working on another
  branch, bring the change into `main` first and tell the owner in plain words). Then open the
  live page after a few minutes and confirm the change is there.
- Before saving, look at `git status`. If there are other unfinished, unrelated changes,
  tell the owner in plain words what they are and ask whether to include them.
- When reporting back, say "saved on this computer" or "website published; it will update
  online in a few minutes", not "committed" or "pushed".
- Never edit or delete `CNAME` or `.nojekyll`; the live site needs them.

### When you can't publish it yourself

Some AI workspaces can save on this computer but are not allowed to upload to GitHub (the
upload fails with a "blocked" or 403 error), and AI agents are not allowed to type into the
owner's Terminal. If publishing fails for a reason like this, do not retry other ways or
explain the technical cause at length. Instead:

1. Finish everything you can first: save the change on this computer and make sure it is ready
   on `main`, so only the upload is left.
2. Open your reply with one clear line saying the website is **not online yet** and the owner
   needs to do one short step.
3. Give simple numbered steps, one action each, with the exact text to paste in its own
   copyable block. For example:
   1. Open the **Terminal** app (press Command + Space, type "Terminal", press Return).
   2. Paste this line and press Return:
      `cd ~/Sites/reading-website && git push origin main`
   3. If it asks you to sign in to GitHub, use your normal GitHub account.
   4. Tell me when it's finished and I'll check the live site.
4. Keep the reason to one short sentence (for example: "My workspace isn't allowed to upload
   to GitHub, so this one step has to come from your computer.").
5. When the owner says it's done, open the live page and confirm the change is there.

## Scope

- Work only inside this project folder. Do not read, write or delete files elsewhere, except
  the session scratchpad for temporary files.
- Keep the site static and simple unless the owner asks otherwise: plain HTML, CSS and
  JavaScript, no build step, no framework.
- Do not add dependencies, package managers, CDNs or external services without asking first.

## File layout

- `index.html` at the root is the home page; other pages are `folder-name/index.html`.
- Put styles in `css/`, scripts in `js/`, images and fonts in `assets/`.
- Use relative links (`../css/site.css`, not `/Users/...` or `http://localhost:8765/...`) so
  the site works from any folder, port or the live domain. Pages one folder deep use `../`.
- Use lowercase, hyphenated file and folder names (`reading-list/`).

## Code standards (for new or hand-written sections)

The Wix markup does not follow all of these and should not be rewritten to. Apply them to
anything you add.

- Valid, semantic HTML5: headings in order, `<section>`, `<article>`, lists for lists.
  New pages also need one `<h1>`, `<main>`, `<nav>`, `<header>` and `<footer>` where they fit.
- Every new page has `<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="utf-8">`, a
  viewport meta tag and a real `<title>` ending in "| The Reading Books Initiative".
- Readable by default: body text at least 16px, line length around 60–75 characters, line
  height about 1.5, good color contrast (WCAG AA).
- Pages must work on phone and desktop widths. Test at 375px and around 1280px.
- Every image has meaningful `alt` text (or `alt=""` if decorative).
- Pages must work with JavaScript turned off where reasonable; scripts enhance, they don't
  gate content.
- No inline `onclick`-style handlers; attach listeners in `js/`.
- Keep CSS in a shared stylesheet rather than `style=""` attributes; reuse existing classes
  (such as the `act-*` event classes) before writing new ones.
- Escape `&` as `&amp;` in text, and use curly quotes and en dashes (’ “ ” –) like the rest of
  the site.

## Content

- Do not copy copyrighted text (books, articles, lyrics) into the site. Use short quotes with
  attribution, summaries, or placeholder text.
- Do not put passwords, API keys, tokens or private personal data in any file. The
  organization's public contact details already on the site (its email addresses and Zelle
  details) are fine to reuse.

## Before you say a change is done

1. Reload the page in the preview and check the console for errors and the network panel
   for 404s (missing images or styles).
2. Click through every link and button you added or changed, including `mailto:` links
   (check the address and subject).
3. Check the layout at phone (375px) and desktop (about 1280px) widths, then reset the size.
4. For events: check dates, weekdays and times match what the owner gave you, upcoming events
   are soonest first and past events are most recent first.
5. Tell the owner in plain words what changed, show a screenshot, list the files touched,
   and say plainly if something could not be checked. Then ask whether to save it locally
   or publish the website (see Publishing).

## Safety

- Before overwriting or deleting a file, look at it first; ask before deleting anything you
  did not create.
- Do not save locally or publish the website (commit or push) unless the owner asks.
