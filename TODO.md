# To do: the Wilder landing page

What is still to be done on landingpage.wildertrips.app, in Ignacio's words where he gave them.
Take one item, do it, tick it here in the same commit. Since 1 Dec 2026 the site has one header and separate pages: Home (headline, survey, sample app), Story (the W to the four doors, one scroll), Research (survey totals). Team is next (item 2).

## Open

- [ ] **1. A more personal story.** "Improve the story so that it's a personable story. It's a bit more
  detailed. Tells the story of a guy on his phone in his bed. Etc etc. idk it's just a possibility."
  Today the film follows the group from the calendar board to the trip. The idea: follow one person
  instead. Example: late at night he lies in bed scrolling his phone, sees his friends' trip idea in
  Wilder, marks the days he could go, and the film follows him until he is on the trip. Ignacio called
  it a possibility, so show it as a short storyboard first and build only after he likes it.
  Scenes live in `film/story-scenes.js` (shots and captions) and the drawings in `film/*.js`.
- [ ] **1b. Show that it is easy because an agency books it.** "In the story itself I want to highlight
  how everything is super easy and simple because it's agency-booked, so it's planned to a T and super
  well planned (as opposed to self-done)." The trip scenes should show the contrast: done yourself it
  is twenty tabs, a spreadsheet and one friend doing everything; through Wilder a travel agency plans
  every detail (transfers, rooms, timings) and the friends just turn up. Keep it visual, little text.
- [x] **2. A "Team" page (team.html, fourth link in the header).** Built 1 Dec 2026 with initials in each person's thread colour, name, "Co-founder" and a LinkedIn link each (Ignacio: no descriptions of what we do). Still to do: real photos or drawn portraits.
  Original note: Who is building Wilder (Ignacio, Akiki, Pep): photo or drawing,
  name, role, one line each. Ask Ignacio which photos and lines to use; nothing about the team is
  published without his yes.
- [ ] **3. Every bit of the story animated to a much higher standard.** "Improve the story so every
  single bit of it is animated to a much higher standard." Each scene should build itself in parts and
  move like the opening does (springs, easing, nothing popping in), never look like a box or a section
  of an HTML page, and show no header. Check each scene with screenshots at several scroll points.
- [ ] **4. A more beautiful presentation of the survey answers.** "Improve the forms response
  presentation of information to be much more aesthetic." Code: `research.js` and the research part of
  `style.css`. Data: `data/research.json` (totals only). Privacy stays as it is: totals only, shown
  from 5 answers, never anyone's written answers.
  Since 3 Dec 2026 this is part of item 14 (a complete redesign), not a restyle of the current bars.
- [x] **5. The app’s five tabs.** The entry screen includes a selectable Trips, Calendar, Feed, Prefs and Profile preview. Desktop Chromium and phone-sized WebKit checks covered all five tabs, keyboard navigation and the JavaScript-disabled layout.

- [ ] **6. Four people on the trip, everywhere.** Ignacio decided, 1 Dec 2026: four people go on the trip, to match
  the four rooms (blue, orange, teal, gold threads). Today the board and the film show only three (You, Ana, Lea).
  Add a fourth person and a fourth calendar strip to the film, and make every "you, Ana and Lea" say four people. Files that name
  only three: film/calendars.js, film/landing.js, film/review.js, story.html, and on Home's sample app tabs.js,
  preview-calendar.js, preview-trips.js and preview-trip-catalog.js.

- [ ] **7. Work on the story's animation and polish it.** Ignacio, 1 Dec 2026: the story (story.html) should be
  worked on and polished as animation. Go scene by scene: the W, the threads to the four rooms, the calendar board
  beside the four-colour chapter bar, every film scene, the photos and the doors. Each part should build itself with
  springs and easing, nothing popping in or cut by an edge. Check with screenshots at many scroll points, at
  laptop and phone size (Playwright; a contact sheet of 12-14 frames shows the flow at a glance).
- [ ] **8. Decide whether the story's calendar scene stays clickable.** Ignacio, 1 Dec 2026: "review the
  clicking on the calendar view in the story (perhaps we need to remove it and just have the story)". Today the
  board has "Try a week in July 2027" buttons (5–11, 12–18, 19–25), and later scenes have more buttons (who to
  invite, I'm interested / Pass, vote for an offer), all in story.html and film/landing.js. Home already has a
  working calendar in the sample app, so the likely answer is: remove the buttons and let the story play by
  scrolling alone. Check first which later scenes depend on those choices (film/story-scenes.js, getStops).

- [ ] **9. Make the Research page MUCH more aesthetic.** Ignacio, 1 Dec 2026, adding weight to item 4: the whole
  page (research.html), not only the answer bars. Today it is a heading, a cork board and a list of collapsed
  question groups, which reads like a form. It should look as designed as Home and the story: the same paper, type
  and thread colours, the numbers shown big and drawn (not a list of rows), and something to see even before 5
  answers arrive. Code: `research.js`, the research part of `style.css`, `data/research.json`. The privacy rules
  stay exactly as they are (totals only, from 5 answers, never typed answers).
  Since 3 Dec 2026 the brief is item 14: rebuild the page, and take this look with it.
- [ ] **10. Improve the sample app on Home and bring it closer to the current UI/UX schema.** Ignacio, 1 Dec 2026:
  "improve the mock-up further and try to align it even more with the current UI/UX schema". The phone on Home
  (index.html `#app-preview`, `tabs.js`, `preview-*.js`, `preview-*.css`) is a simplified mock-up; its note says
  so and should stay. Compare each of the five tabs (Trips, Calendar, Feed, Prefs, Profile) with the screens in
  Wilder-planning, `workspace/ui/application/screens/` and `journeys/` (exact wording, what is on each screen,
  what is left out, e.g. calendar.md says no legend and no "Days marked until" line), and with the app's style in
  `workspace/style/`. Keep it simple enough to understand in a few taps. The Calendar tab was redone on 1 Dec to
  calendar.md; the other four have not been checked against the schema yet.

- [x] **11. Feed › Proposals and "Invest in us".** Ignacio, 2 Dec 2026. The sample app's Feed now has three views,
  Proposals · Reels · Wishlist (`preview-proposals.js`, styles at the end of `preview-feed.css`): one card at a time,
  people, dates and budget band, no destination, swipe or tap right for Interested, left for Pass, as in
  Wilder-planning `journeys/proposal.md`. Reels stays the view that opens first. The menu tab "Investors" is now
  "Invest in us" on every page (the cousin expected "Investors" to list who had invested).
- **Home headline, Ignacio 2 Dec 2026:** "A social network for organising travel" (replaces "Trips, friends, no
  hassle" on Home and in link previews; the Story film's opening line still says the old words).
- **Kept as they are, Ignacio 2 Dec 2026:** the warm colours ("I've gotten good feedback on it").
- [x] **12. Show that Story is read top to bottom.** Ignacio, 2 Dec 2026: a slim upright bar on the right
  (`story-guide.js`, `story-guide.css`): "Scroll the story" label, how far through the story (click to jump),
  a dropping arrow when the reader stops, ▶ to scroll the page automatically and a speed button (½×, 1×, 2×, 4×).
  On first visit a note says "This page is a story". Any wheel, touch or scroll key gives control back.
- [x] **13. A guide on the Home mock-up.** Ignacio, 2 Dec 2026. The tour starts on its own when the
  phone is on screen: Calendar (it marks 9–11 July, the days that also suit Ana and Lea), Preferences,
  Feed › Proposals, a short look at Reels and the wishlist, then Trips › Planning with one trip at each
  stage, in stage order. It ends with "That’s the core idea. You can explore the whole app." "End the tour"
  stops it early. (The first version asked for a tap to start. Ignacio dropped that on 3 Dec: no play veil.
  The same day he asked for a slideshow, not a video: the sentence waits, an arrow points at the thing,
  and Next moves on.) Code: `home-guide.js`, `home-guide.css`. Planning gained one sample
  trip each for Who & when, Questions, Offers and Pay, so the tour has a stage to point at.
- [ ] **14. Complete redesign of the Research tab.** Ignacio, 3 Dec 2026: "complete redesign of the research tab."
  The Research page (`research.html`, the Research link in the header) is rebuilt, not polished. Items 4 and 9
  are the same job at a smaller size; do them inside this redesign. Today it is a heading, a cork board, two
  survey tabs and collapsed question groups (`research.js`, the research part of `style.css`, `data/research.json`).
  Privacy stays exactly as it is: totals only, shown from 5 answers, never written answers or contact details.

- [ ] **15. Photographs at a considered level. The page stays. Akiki's agent picks the tool.** Ignacio, 3 Dec 2026.
  The conceptual structure of this site stays: the same pages, the same story (one group, four people, the door, the trip). Do not turn the site into a different layout. Items 3, 4, 7, 9 and 14 still stand inside that structure. The cork boards stay out. The paper colour, what replaces the boards, the 2026 phone and a wardrobe stay not decided.
  The pictures change. Every picture becomes a realistic retro black-and-white photograph of contemporary people, contemporary clothes and contemporary technology, in the line of Ines Balasch Sola's sheet (planning repo, `workspace/style/references/taste/20261203-ines-retro-bw`). Colour on the page is for the app and for what we choose to highlight. The photographs stay black and white.
  The standard of the image and the composition is https://halcy.site, looked at 3 Dec 2026. The first screen is one photograph across the whole width: friends from above, hard sun, a game of cards, the name and one sentence sitting on the picture. Further down, a quieter photograph sits in a wide empty page beside a short line, and another runs the full width. That is the bar for the crop, the light and what is left out. Imagine that bar in black and white, in the line of the sheet. Do not copy Halcy's type, product or layout.
  The motion has to be better than the canvas film on the page now. Same story. Items 3 and 7 still say how (springs, easing, nothing popping in), and they apply to a photograph once one is accepted. Do not animate a drawing and call it done.
  Grok Imagine is out for these pictures. Ignacio rejected the frames the same day: first an ordinary kitchen snapshot, then frames that read as a fashion advertisement. The prompt was part of that, and a general picture model was the other part. Do not generate another frame in that tool.
  **Akiki's agent:** find the tool setup that can reach that photograph, and write the result back on this item. Do not subscribe. Do not spend money. Do not put a picture on the site. Check every price on the tool's own page before treating it as current. What was read on 3 Dec 2026:
  - Midjourney is the specialist for a considered still. Its plan page did not load (a Cloudflare wall). Four write-ups that day, each citing docs.midjourney.com, agree: Basic $10 a month, Standard $30, Pro $60, Mega $120, about 20% less if the whole year is paid at once, no free plan. The test is one month of Basic, not the year. The sheet is the style reference, with one sentence: black and white, people now, clothes now, a current phone, tight crop, hard side light. A secondary report, not their terms page, says a company over $1,000,000 a year in revenue needs Pro or Mega to use the pictures commercially. That page did not load. Mark it not verified until you open it.
  - Krea is the second test: a desk of many models. Their pricing page that day: Free is $0 with 100 compute units a day and no commercial licence. Basic is $9 a month, or $5.25 a month if the year is paid up front. Flux, on that desk, is the plainer photographic model. A picture that will be published has to be made on a plan that includes the commercial licence. Use Krea if Midjourney's house look is too polished.
  - Higgsfield is the wrong tool for a still. It is a video and advertising studio. From its pricing page as recorded the same day: the free plan has no monthly credits, and Starter is $19 a month for 270 credits. Do not subscribe for these photographs.
  Hand back which setup, the cost of one month, what a person does in the tool, and what would make that setup fail. Paying is not decided. If both still tests miss the Halcy bar, say so. A person with a camera is the specialist if a model cannot reach it. Do not invent what that person would cost.
  The same job is the open note in Wilder-planning, `apps/style/notes/20261203-184200-ibs-grok-photograph-tool.md`.

- [ ] **16. Storyboard for See it in action, as photographs animated by Runway or Higgsfield.** Ignacio, 5 Dec 2026:
  "use runway or higgsfield to convert all images/animations into animations made by them (except the W and Wilder
  and tagline) … just create a rough storyboard". Draft on branch `agent/landing-sprint-dec5`: `storyboard/index.html`
  (open it from a local server; it has an animatic), and `story.html` (See it in action) now plays the same shots by the scroll after the unchanged W opening, each frame labelled with how it is built; the old drawn film is `story-film.html`. Fifteen shots, 68 seconds: Max in bed at 00:40, his three friends
  say yes, the usual way (twenty tabs) against an agency planning it to a T, sealed offers, own shares, Friday morning,
  the four out of the door, the trip, phones face down. It answers items 1, 1b, 6, 8 and the door and photographs
  of 3 Dec in one story. The shots and their prompts are data in `storyboard/shots.js`; the six Home stills (H1–H6)
  are there too. App screens stay in code, in colour, over the clips. Not decided: paying for either tool, the
  the name Max (a placeholder), and the story itself until Ignacio likes it.

## Waiting on someone else

- [ ] **The web address.** On 1 December the CNAME resolved to `ignaciobalaschsola.github.io`, but a fresh HTTPS client received a certificate for a different hostname. Check custom-domain certificate provisioning in GitHub Pages settings and enable HTTPS once it is ready.
