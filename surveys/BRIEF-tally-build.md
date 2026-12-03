# Brief: build the two Wilder surveys in Tally (builder helper, 3 Dec 2026)

Write everything for Ignacio self-contained and in plain, simple words (Feynman style). When numbers or options are
involved, compute them in a small Python script instead of reasoning in prose.

## Goal
Create two Tally forms that behave exactly like the plans in `surveys/travellers.json` and `surveys/agencies.json`
(same questions, options, required flags, page breaks and skips), test every skip route on the real public form page,
and record the result. Approved plan: Visualizing Architecture review 2026-12-03-wilder-surveys-move-to-tally.

## What exists
- Repo: ~/Documents/Wilder/Wilder-landingpage (another session also edits this repo: commit ONLY files you create
  under surveys/, `git add <paths>`; never `add -A`; do not push - the main session pushes).
- Plan format (from Microsoft Forms): items in order; `{"section": title, "subtitle"}` = new page;
  `{"q", "options", "multi", "required", "type": "text", "long", "subtitle", "branch": {option: target}}`;
  target = a later question's title, "section:<title>" or "END". Form title and description at the top.
- Tally API key: macOS Keychain, `security find-generic-password -s balasch.wilder.tally-api-key -w`
  (Ignacio is creating it now; if missing, wait and retry every 30 s). NEVER print it, log it or write it to a file.
- Tally API: https://api.tally.so, `Authorization: Bearer <key>`, 100 requests/minute (keep to ~1 per second).
  Docs downloaded to /private/tmp/claude-501/-Users-ignaciobalaschsola/bafe709f-d42e-446f-9393-85f48565ef2b/scratchpad/tallydocs/
  (forms POST/PATCH schemas incl. CONDITIONAL_LOGIC, block reference, submissions list).

## Decisions already made
- Forms live in Ignacio's Tally account (signed up with Google). Status PUBLISHED.
- Single choice = MULTIPLE_CHOICE options; tick-all = CHECKBOXES; 7+ options may become DROPDOWN (fine either way).
- Each Microsoft section becomes a Tally page (PAGE_BREAK). The section subtitle becomes a text block at the top of the page.
- Skips: Tally's CONDITIONAL_LOGIC. A skip to a later section = JUMP_TO_PAGE. A skip to a later question on the same
  page = HIDE_BLOCKS of the questions in between. A skip to a question on a later page = jump to that page and hide
  the questions before it there. "END" (consent "No", agency "None of these") = respondent cannot submit:
  show a short "Thank you, this survey is not for you, you can close this page" text and HIDE_BUTTON_TO_DISABLE_COMPLETION
  (or a cleaner Tally way if the docs show one). Note: Tally evaluates logic on the current answers, so a skip must
  also hold when the answer is changed back.
- Keep question wording exactly as in the plans.

## Deliverables
1. `surveys/tally_build.py`: Python standard library only, reads a plan JSON, creates (first run) or fully updates
   (PATCH with all blocks) the Tally form. Form ids go to `surveys/tally-forms.json`
   (`{"travellers": {"id", "share_url", "edit_url"}, "agencies": {...}}`).
2. `surveys/tally-questions.json`: for each form, question title -> Tally question id/field key, plus option text ->
   option id where Tally uses ids (the results sync needs this).
3. Test every route on the public form page (https://tally.so/r/<id>) in Safari, in ONE Safari window of your own
   (address it by its window id; never `activate`, never touch other windows; close it when done). Routes:
   travellers: consent No; Q3 each skip option; Q4 skip; Q6 "0"; Q7 "0"/"Unsure"; Q11 "We did not try"; Q14 skip;
   full route. Agencies: consent No; business "None of these"; "Travel start-up"; "Fully automated"; Q3 "0"; Q4 "No";
   Q10 each skip; Q11; Q13 skip; full route. Do NOT submit, ever (submissions would count as real answers).
4. A short report file `surveys/tally-build-report.md` (plain words): what was built, each route and what it showed,
   anything that could not be made to behave like the plan.
Done = both forms published, every route walked and matching the plan, ids saved, report written, files committed.
If something in this brief is wrong or blocks you, stop and reply `QUESTION:` or `STUCK:` instead of guessing.
Reply to the main session in a few lines; details go in the report.
