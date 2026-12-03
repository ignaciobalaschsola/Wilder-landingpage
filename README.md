# Wilder landing page

The page opens with a sample group trip. Visitors choose dates, explore an agency offer, or take either KTH survey. The research section shows the latest published totals, and the optional illustrated film runs for 40 seconds. GitHub Pages serves the public version at **https://landingpage.wildertrips.app**.

## Before you draw or edit

Read `AGENTS.md` in this repository first. Ines Balasch Sola locked parts of this page on 3 Dec 2026. The record, the photos of the page she saw, and the door animation are in Wilder Style (planning repository, `workspace/style/recorded-choices/feedback/20261203-ines-landing.md`, and the "Public website" rows of `DECISIONS.md`). Do not change a colour, a picture, the film, the header or the words until that record has been read. The same words are in `CLAUDE.md` and `.github/copilot-instructions.md`.

## Read these first: where Wilder's context lives

This repository is only the public page. What Wilder is, how the app works and what the team has decided
lives in two other places. An agent (or person) about to change this page should read both first: the film's
steps, the wording and the research all have to match them.

### 1. The planning repository: what Wilder is and how it works

**https://github.com/ignaciobalaschsola/Wilder-planning** (private; Ignacio, Akiki and Pep have access).
It is the decision and evidence record for the company, not app code. Start with:

| Where | What it tells you |
|---|---|
| `README.md` | One-page map: the product, the two surfaces (members' app and agencies' market), where everything is |
| `AGENTS.md` | The rules every agent follows before changing anything, including the operating boundary |
| `docs/specs/2026-09-17-marketplace-design.md` | The design of record: how a trip is created, how the market runs, how money moves |
| `workspace/idea/overview.md` | The idea in plain words, and "How it works, start to finish": availability → proposal → brief → sealed offers → checkout with the organiser named → the trip. The film's twelve steps come from here |
| `workspace/ui/application/journeys/` | One file per screen journey (proposal, brief, offers, checkout, shares, ledger…), for exact app wording |
| `workspace/style/` | Colour, typeface, mark, headline and motion decisions (the locked MVP style) |
| `DECISIONS.md` | Every decision with date, who made it and why. Check it before changing anything visible |
| `QUESTIONS.md`, `ROADMAP.md` | What is still open, and what comes when |

### 2. The OneDrive team drive: documents, pitches and the research

**KTH OneDrive → `Wilder` → `Wilder Team Drive`**, shared with the team. Pitches and course work are edited
there as Word, PowerPoint and Excel files, not in git. Start with `00 Read me first.docx`.

| Folder | What is in it |
|---|---|
| `01 Full vision` | The full vision as a document and slides: the long story of Wilder |
| `02 Investor pitch` | Pitch for investors (document and slides) |
| `03 Agency pitch` | Pitch for travel agencies, the supply side |
| `04 Applications` | Applications to programmes, e.g. KTH Innovation Launch |
| `05 Business Model/IBM Team Project` | The KTH Innovative Business Models course project, where this page's research comes from. See below |
| `09 Archive` | Older versions; don't work from these |

Inside `05 Business Model/IBM Team Project`:

- `Forms/` contains the team’s Tally workspace link and archived versions of the surveys.
- `Data and scripts/Interviews/`: the survey questions as Word files, backups, and `raw answers/`, the private copies `scripts/sync-research` saves. **Personal data: never copy anything from here into this repository.**
- `Data and scripts/Assumption map`, `Points model`, `Evidence`: the business-model analysis (Python scripts and their outputs) and the sources behind them.
- `Business model design/`: the assumption map and hypotheses, and the token, tier and commission model.
- `Report/`: the team's course report. `Requirements/`: the course brief, grading and readings.

**In short:** take what Wilder does and how it is said from the planning repository. Take what the team is
testing, and the survey material, from the OneDrive project folder. Only totals from the surveys ever come here.

## How it is served

GitHub Pages serves the files in this repository exactly as they are; there is no build step. The `CNAME` file
holds the name `landingpage.wildertrips.app`, and in Cloudflare (which runs the DNS for wildertrips.app; the name is registered at IONOS) a DNS line of
type CNAME, set to "DNS only", says `landingpage` is really `ignaciobalaschsola.github.io`. Editing a file on `main` republishes the
page within about a minute.

| File | What it is |
|---|---|
| `site-header.css` | The one header every page shares (Home, Story, Research, Team); the same bar closes the story page. No page has a footer |
| `team.html` + `team.css` | Team: Ignacio, Akiki and Pep, each in their thread's colour |
| `investors.html`, `investors.css` | Invest in us (menu name since 2 Dec 2026; was "Investors"): not raising yet, the round opens 15–19 Feb 2027, a button opens the investor list (Microsoft Form "Wilder: VC Contact Form") in the survey dialog. |
| `index.html` + `home.css` | Home: the headline, three identical buttons (traveller survey, agency survey, "Leave a thought") and the sample app on its harbour drawing, which runs to the right edge of the window. "Leave a thought" is a Microsoft Form in Ignacio's account ("Wilder: leave a thought", made 1 Dec 2026); answers arrive there, not by email |
| `home-guide.js` + `home-guide.css` | The tour on Home's sample phone. A slideshow: each step is a sentence, a pink arrow on the thing to look at, and Next. It walks Calendar, Preferences, Proposals, Reels, the wishlist and Planning. "End the tour" stops it |
| `preview-calendar.js` + `.css` | The sample app's Calendar tab: a July grid in the app's four colours; mark 9–11 July and it finds the shared weekend |
| `story.html` | Story: the W is drawn, four threads run to four friends' rooms, the cords turn along the chapter bar beside the July calendar, then the trip film and the four doors (menu label "See it in action", "In action" on phones) |
| `research.html` | Research: the two surveys' questions and totals |
| `opening/` + `intro.js` | The opening before the film: Wilder's own W animation (copied unchanged from Wilder-planning `workspace/style/explorations/2026-11-10-round2-lines-and-flare/motion/opening/`, the opening chosen on 10 Nov 2026, plus a `maxDpr` option), then the scroll zoom into the W and the struck headline |
| `film/` | Scroll-driven scenes, locally served typeface and downloadable movie |
| `style.css` | Entry screen, research board and illustrated trip layout |
| `tabs.js` + `app-preview.css` | The five example screens and the date-matching demo, using the same sample calendars as the film |
| `preview-trips.*` + `preview-trip-catalog.js` | The sample trip lists, destinations, invitations, group votes, and booked itineraries. Changes last for the current visit. |
| `preview-feed.*`, `preview-prefs.*`, `preview-profile.*` | Scrollable reels and wishlist, editable preferences, and the sample traveller’s profile and private reviews |
| `survey.js` + `survey.css` | Opens the Tally research surveys and the separate feedback and investor forms in a shared dialog |
| `feedback.js` | Sends the visitor’s thought through FormSubmit to marketingwilderapp@gmail.com, independently of the research totals. On first use, FormSubmit emails the mailbox an activation link. |
| `research.js` | Draws the research section from `data/research.json` |
| `data/research.json` | Survey totals only (written by the script below, never by hand) |
| `research/config.json` | Current form IDs, accepted consent answers and the IDs of questions approved for publication |
| `scripts/sync-research` | Refreshes the totals |

## Refreshing the research

The Home and Research survey buttons open the published forms directly from Tally. The **Sync survey results** GitHub Actions workflow checks Tally hourly and when the sync code or survey configuration changes. It updates `data/research.json` with the approved questions, choices and qualifying response totals, then checks whether GitHub Pages needs to republish them. Newly added questions need approval in `research/config.json` before their results appear.

To refresh immediately, use **Actions → Sync survey results → Run workflow** on `main`. GitHub supplies the Tally API key from the repository secret. Running `scripts/sync-research` locally uses `TALLY_API_KEY` or the configured Mac Keychain entry. It also writes a private backup if the configured team-drive folder is mounted.

## What is never published

The repository is public, so personal data must never reach it:

- **Written answers stay private.** For an approved written question, the page can show how many people answered it once the survey reaches the publication threshold.
- **Consent and contact questions are left out.** The current form IDs, exact consent choices and approved question IDs are configured per survey. A changed or missing gate stops the refresh. The questions can appear before the first results update.
- **No counts below 5 answers per survey.** With 2 answers, someone who knows one of the two people could
  read off what that person picked.
- **A guard stops the script** if any typed text, email or phone number would end up in `data/research.json`.
  `python3 -m unittest discover tests` proves it with a fake answer full of personal data.
- `.gitignore` refuses raw answer files.
