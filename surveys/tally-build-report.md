# Tally build report (3 Dec 2026)

## What was built
- Two Tally forms, both PUBLISHED, built by `surveys/tally_build.py` from `travellers.json` and `agencies.json`.
- Travellers: https://tally.so/r/1W7G6g (edit: https://tally.so/forms/1W7G6g/edit). Agencies: https://tally.so/r/LDW5ky (edit: https://tally.so/forms/LDW5ky/edit).
- Form ids: `tally-forms.json`. Question ids and option ids: `tally-questions.json` (question text -> question id, option text -> option id).
- Re-running `python3 tally_build.py travellers|agencies` updates the same form and keeps the same ids (ids are derived from the question text).
- Each Microsoft section is a Tally page; the section subtitle is a text block at the top of the page. Single choice = multiple choice, tick-all = checkboxes (no dropdowns). Wording is unchanged.
- Skips are Tally conditional logic: jump to a page, hide the questions in between. "END" shows a short thank-you note, hides the rest of the page and removes the Next/Submit button, so the respondent cannot go on.

## How it was tested
Headless Chromium (no window on screen) opened the public page of each form, answered the questions like a respondent, pressed Next page by page, and recorded which questions were visible. That list was compared with what the plan says should be shown. Nothing was ever submitted: each walk stopped at the final button.
Every skip answer in both plans was walked once (the rest of the answers are the first answer that causes no skip), plus one full route with no skips. Result: 36 of 36 routes match the plan exactly (same questions shown, same ending).

| Form | Route | Result |
|---|---|---|
| travellers | full route (no skips) | match, 22 questions shown, reaches Submit button |
| travellers | Are you at least 18 years old, and do you agree to take part = No | match, 1 questions shown, stops at thank-you note |
| travellers | In the last 12 months, did your friends talk about a trip th = No, all the trips we discussed went ahead | match, 20 questions shown, reaches Submit button |
| travellers | In the last 12 months, did your friends talk about a trip th = No, we still have one or more trips in the works | match, 20 questions shown, reaches Submit button |
| travellers | In the last 12 months, did your friends talk about a trip th = No, we discussed no overnight trip | match, 6 questions shown, reaches Submit button |
| travellers | In the last 12 months, did your friends talk about a trip th = Unsure | match, 20 questions shown, reaches Submit button |
| travellers | Thinking of the latest of those trips, what is its status to = We still want to go but have no date | match, 21 questions shown, reaches Submit button |
| travellers | Thinking of the latest of those trips, what is its status to = We have a future date | match, 21 questions shown, reaches Submit button |
| travellers | Thinking of the latest of those trips, what is its status to = Something else | match, 21 questions shown, reaches Submit button |
| travellers | Thinking of the latest of those trips, what is its status to = I’m unsure | match, 21 questions shown, reaches Submit button |
| travellers | In the past 12 months, how many different overnight trips di = 0 | match, 9 questions shown, reaches Submit button |
| travellers | Of the trips your group discussed in the past 12 months, how = 0 | match, 21 questions shown, reaches Submit button |
| travellers | Of the trips your group discussed in the past 12 months, how = Unsure | match, 21 questions shown, reaches Submit button |
| travellers | On that planning attempt, how important was it to find a dat = We did not try to agree on dates | match, 21 questions shown, reaches Submit button |
| travellers | In the last year, has a trip you planned been cancelled, or  = No, or for another reason | match, 21 questions shown, reaches Submit button |
| travellers | In the last year, has a trip you planned been cancelled, or  = No trip discussed | match, 21 questions shown, reaches Submit button |
| travellers | In the last year, has a trip you planned been cancelled, or  = Unsure | match, 21 questions shown, reaches Submit button |
| agencies | full route (no skips) | match, 21 questions shown, reaches Submit button |
| agencies | Do you agree to take part on the terms described above? = No | match, 1 questions shown, stops at thank-you note |
| agencies | Which best describes your business today? = Travel start-up | match, 21 questions shown, reaches Submit button |
| agencies | Which best describes your business today? = Fully automated AI trip planner | match, 10 questions shown, reaches Submit button |
| agencies | Which best describes your business today? = None of these | match, 3 questions shown, stops at thank-you note |
| agencies | In the past 12 months, how many different groups of friends, = 0 | match, 11 questions shown, reaches Submit button |
| agencies | In the past 12 months, do you remember an enquiry from a gro = No | match, 12 questions shown, reaches Submit button |
| agencies | In the past 12 months, do you remember an enquiry from a gro = I handled a friend-group enquiry but don’t know their ages | match, 12 questions shown, reaches Submit button |
| agencies | In the past 12 months, do you remember an enquiry from a gro = Outside my role | match, 12 questions shown, reaches Submit button |
| agencies | How long after the first enquiry did your team send a priced = No offer was sent and the enquiry is closed | match, 21 questions shown, reaches Submit button |
| agencies | How long after the first enquiry did your team send a priced = No offer has been sent and the enquiry is still open | match, 20 questions shown, reaches Submit button |
| agencies | How long after the first enquiry did your team send a priced = Unsure | match, 20 questions shown, reaches Submit button |
| agencies | How much active staff time did that first priced offer take  = Under 1 hour | match, 21 questions shown, reaches Submit button |
| agencies | How much active staff time did that first priced offer take  = 1 to under 3 hours | match, 21 questions shown, reaches Submit button |
| agencies | How much active staff time did that first priced offer take  = 3 to under 8 hours | match, 21 questions shown, reaches Submit button |
| agencies | How much active staff time did that first priced offer take  = 8 hours or more | match, 21 questions shown, reaches Submit button |
| agencies | How much active staff time did that first priced offer take  = Unsure | match, 21 questions shown, reaches Submit button |
| agencies | How much active staff time did that first priced offer take  = Prefer not to answer | match, 21 questions shown, reaches Submit button |
| agencies | How important was it to decide quickly whether this request  = I wasn’t involved in that decision | match, 20 questions shown, reaches Submit button |

## Not made to behave exactly like the plan / not tested
- Not tested: changing an answer back after a skip (Tally re-evaluates on the current answers, so it should hold, but no route changed an answer twice).
- Not tested: more than one skip answer in the same run (each route changes one skip answer, as the brief asked).
- Tally shows A, B, C letters next to options by default; the plans have none. Cosmetic.
- The thank-you note for "No" / "None of these" appears on the same page and the Next button disappears; Tally has no separate end page for this.
- Safari was not used for the walks (it showed leave-page dialogs); a headless Chromium walk replaced it as agreed.
