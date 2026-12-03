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

## Waiting on someone else

- [ ] **The web address.** On 1 December the CNAME resolved to `ignaciobalaschsola.github.io`, but a fresh HTTPS client received a certificate for a different hostname. Check custom-domain certificate provisioning in GitHub Pages settings and enable HTTPS once it is ready.
