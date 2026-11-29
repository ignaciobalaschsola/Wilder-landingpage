# Wilder landing page

The public page at **https://landingpage.wildertrips.app**. It opens with a 32-second illustrated trip that visitors can play or scroll through, and shows our two KTH
surveys as research: every question, and how many people picked each answer.

## How it is served

GitHub Pages serves the files in this repository exactly as they are; there is no build step. The `CNAME` file
holds the name `landingpage.wildertrips.app`, and at IONOS (where wildertrips.app is registered) a DNS line of
type CNAME says `landingpage` is really `ignaciobalaschsola.github.io`. Editing a file on `main` republishes the
page within about a minute.

| File | What it is |
|---|---|
| `index.html` | The trip film, FAQ, how a trip happens, friends first and research |
| `film/` | Scroll-driven scenes, locally served typeface and downloadable movie |
| `style.css` | The locked MVP style: pink `#EC4274` on paper `#F4EEE2`, green `#3FA77D`, Outfit, the N1 mark |
| `research.js` | Draws the research section from `data/research.json` |
| `data/research.json` | Survey totals only (written by the script below, never by hand) |
| `research/config.json` | Which surveys, how questions are grouped, which questions are never published |
| `scripts/sync-research` | Refreshes the totals |

## Refreshing the research

    scripts/sync-research --push

It opens one tab in Ignacio's Safari (Microsoft Forms only gives answers to the form's owner, who is logged in
there), reads both surveys, closes the tab, counts, and pushes `data/research.json` if the totals changed.
A private copy of the raw answers goes to the Wilder team drive (`05 Business Model/IBM Team Project/Data and
scripts/Interviews/raw answers/`), never to this repository.

## What is never published

The repository is public, so personal data must never reach it:

- **Typed text never leaves the Mac**: stories, contact details and "Other" answers. For a written question the
  page says only that it exists.
- **Consent and contact questions are left out**, and an answer counts only if the person said yes to consent.
- **No counts below 5 answers per survey.** With 2 answers, someone who knows one of the two people could
  read off what that person picked.
- **A guard stops the script** if any typed text, email or phone number would end up in `data/research.json`.
  `python3 -m unittest discover tests` proves it with a fake answer full of personal data.
- `.gitignore` refuses raw answer files.
