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
  looks off; the film still shows a "Step n of 12" line (`film/landing.js` STEPS), which should go too.

- [ ] **6. Finish the opening, checked on screen.** Built on 30 Nov: the page opens on the four threads
  arriving (Wilder's own opening engine in `opening/`, driven by scrolling in `intro.js`), the view
  follows them down while they write the W, then the W comes apart into four coloured bands that thin
  into threads and are pulled out of its right end (`threads.js`), walk down past the tagline and fade
  into the storybook. Still to check with screenshots: the small knots at the W's bottom turns are
  gone (fix written, not yet seen); the threads really reach and fade into the storybook; the
  storybook builds itself in parts (`--build` in `film/landing.js` and `style.css`) with no header
  and no visible box edge. Ignacio said "it should feel much more organic" about the threads leaving
  the W; show him this version first.

## Waiting on someone else

- [ ] **The web address.** Pep adds the DNS record in Cloudflare: CNAME `landingpage` pointing to
  `ignaciobalaschsola.github.io`, "DNS only". Then GitHub issues the certificate and HTTPS is switched on.
