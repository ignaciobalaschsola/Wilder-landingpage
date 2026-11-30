# To do: the Wilder landing page

What is still to be done on landingpage.wildertrips.app, in Ignacio's words where he gave them.
Take one item, do it, tick it here in the same commit. The page is one animated story: four friends'
threads arrive, write the W (Wilder's own opening from Wilder-planning, `opening/`), walk down past
"Trips, friends, ~~hassle~~" and into the storybook film (`film/`), then the research.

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
- [ ] **2. A "The team" section.** Who is building Wilder (Ignacio, Akiki, Pep): photo or drawing,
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
- [ ] **5. The app's five tabs instead of "Twelve steps, one app".** Remove that section and show
  mock-ups of the app screens from the UI schema, the five core tabs: Trips, Calendar, Feed, Prefs,
  Profile. The screens are drawn by Wilder Mockup in Wilder-planning (`apps/phone-preview`, built with
  `python apps/phone-preview/compile.py`). *Built on 30 Nov, not yet checked on screen:* the section
  `#how` in `index.html` draws the five phones in Wilder's look (`style.css` "The app's five tabs",
  `tabs.js` makes them rise in). Still to do: screenshot it at desktop and phone widths and fix what
  looks off. (The film's "Step n of 12" count was removed on 30 Nov; the line now names only what happens.)

- [ ] **6. Show Ignacio the new opening.** Rebuilt on 30 Nov to his order, checked with screenshots at
  1440x900 and 390x844: the threads write the W (`intro.js`, Wilder's own engine in `opening/`) and the
  W stays made and scrolls away; "Wilder" / "A social network for travel" rises in letter by letter
  with no threads; the four threads come back down from the top (`threads.js`), pass the tagline,
  stop at the roof of a night scene of four friends alone in bed with their phones (`beds.js`, "Close
  friends. Far apart.") and each drops into its own friend's phone; then they let go and fade into
  the storybook's calendar board. Waiting for his opinion on the beds drawing and the copy.

## Waiting on someone else

- [ ] **The web address.** Pep adds the DNS record in Cloudflare: CNAME `landingpage` pointing to
  `ignaciobalaschsola.github.io`, "DNS only". Then GitHub issues the certificate and HTTPS is switched on.
