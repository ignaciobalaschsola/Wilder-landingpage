"""Run: python3 -m unittest discover tests. Proves no typed text from a respondent reaches data/research.json."""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
from sync_research.count import MIN_RESPONSES, count_survey, leaked  # noqa: E402

CHOICE = lambda opts, multi=False: json.dumps({"Choices": [{"Description": o} for o in opts], "ChoiceType": 2 if multi else 1})
FORM = {"id": "form-v3", "title": "T", "questions": [
    {"id": "c", "order": 1, "type": "Question.Choice", "title": "I am 18 or older and agree", "questionInfo": CHOICE(["Yes"])},
    {"id": "a", "order": 2, "type": "Question.Choice", "title": "How old are you?", "questionInfo": CHOICE(["18-20", "21-24"])},
    {"id": "m", "order": 3, "type": "Question.Choice", "title": "What was hard?", "questionInfo": CHOICE(["Dates", "Money"], True)},
    {"id": "s", "order": 4, "type": "Question.TextField", "title": "Tell us the story", "questionInfo": None},
    {"id": "e", "order": 5, "type": "Question.TextField", "title": "Can we call you", "questionInfo": None},
]}
CFG = {"key": "t", "name": "T", "who": "w", "answer_url": "u", "minutes": 1,
       "form_id": "form-v3", "required_answers": {"c": ["Yes"]},
       "public_sections": [{"title": "About the trip", "question_ids": ["a", "m", "s"]}]}


def resp(age, hard, story, contact, consent="Yes"):
    ans = [("c", consent), ("a", age), ("m", hard), ("s", story), ("e", contact)]
    return {"answers": json.dumps([{"questionId": q, "answer1": v} for q, v in ans])}


class Privacy(unittest.TestCase):
    def test_no_typed_text_published(self):
        rs = [resp("21-24", "Dates;Money;My cousin Marta flaked", f"Anna planned Lisbon {i}", "anna@kth.se +46 70 123 45 67")
              for i in range(MIN_RESPONSES + 1)]
        out = count_survey(CFG, FORM, rs)
        text = json.dumps(out)
        for secret in ["Anna", "Lisbon", "anna@kth.se", "70 123", "Marta", "Can we call you"]:
            self.assertNotIn(secret, text)
        self.assertEqual(leaked({"surveys": [out]}, {"t": {"form": FORM, "responses": rs}}), [])
        opts = {o["label"]: o["count"] for q in out["sections"][0]["questions"] if q["kind"] == "multi" for o in q["options"]}
        self.assertEqual(opts, {"Dates": 6, "Money": 6, "Other": 6})

    def test_no_counts_below_minimum(self):
        out = count_survey(CFG, FORM, [resp("18-20", "Dates", "x", "y")] * (MIN_RESPONSES - 1))
        for q in out["sections"][0]["questions"]:
            self.assertNotIn("options", q)
            self.assertIsNone(q["answered"])

    def test_no_consent_not_counted(self):
        out = count_survey(CFG, FORM, [resp("18-20", "Dates", "", "", consent="")] * 9)
        self.assertEqual(out["responses"], 0)

    def test_wrong_form_missing_consent_or_changed_choice_stops_publication(self):
        for cfg in ({**CFG, "form_id": "unrelated"}, {**CFG, "required_answers": {}},
                    {**CFG, "required_answers": {"missing": ["Yes"]}},
                    {**CFG, "required_answers": {"c": ["I changed my mind"]}}):
            with self.subTest(cfg=cfg), self.assertRaises(ValueError):
                count_survey(cfg, FORM, [])

    def test_only_new_opt_ins_contribute_and_unknown_questions_stay_private(self):
        unknown = {"id": "private", "order": 6, "title": "Private contact", "type": "Question.TextField"}
        form = {**FORM, "questions": [*FORM["questions"], unknown]}
        responses = [resp("21-24", "Dates", "", "", consent="Yes") for _ in range(5)]
        responses.extend([resp("21-24", "Money", "", "", consent=s) for s in ("", "No", "Old consent")])
        public = count_survey(CFG, form, responses)
        self.assertEqual(public["responses"], 5)
        self.assertNotIn("Private contact", json.dumps(public))
        self.assertNotIn("I am 18 or older", json.dumps(public))

    def test_guard_catches_a_leak(self):
        rs = [resp("21-24", "Dates", "secret story here", "")]
        self.assertTrue(leaked({"x": "secret story here"}, {"t": {"form": FORM, "responses": rs}}))
        self.assertTrue(leaked({"x": "mail me at a@b.se"}, {"t": {"form": FORM, "responses": []}}))


if __name__ == "__main__":
    unittest.main()
