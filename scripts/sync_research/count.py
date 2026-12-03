"""Turn raw survey answers into public totals. Pure functions: no network, no files.

What goes public, per question:
- a one-click question (Microsoft Forms "Choice"): how many people picked each option;
- a free-text question: only how many people wrote something, never the text.
Each new survey has an explicit form ID, consent question and accepted answer. Only approved
question IDs appear in public results. A missing consent or an unknown form stops the sync.

Two more guards keep any single person from being recognisable:
- Below MIN_RESPONSES answers, no option counts are published at all: with 2 answers, a friend who knows
  one of the two people could read off what that person picked.
- leaked() verifies each public string against its approved source field and checks
  that respondent-derived fields contain only aggregate counts.
"""
from __future__ import annotations

import json
import re

MIN_RESPONSES = 5


def _choices(question: dict) -> tuple[list[str], bool]:
    info = json.loads(question.get("questionInfo") or "{}")
    names = [c["Description"] for c in info.get("Choices", [])]
    return names, info.get("ChoiceType") == 2  # 2 = tick all that apply


def _split_multi(raw: str, options: list[str]) -> list[str]:
    """Forms stores several ticks as 'A;B;'. Options may contain ';' themselves, so match known options first."""
    picked, rest = [], raw
    for opt in sorted(options, key=len, reverse=True):
        if opt in rest:
            picked.append(opt)
            rest = rest.replace(opt, "")
    leftover = [p for p in (x.strip() for x in rest.split(";")) if p]
    return picked + (["Other"] if leftover and "Other" not in picked else [])


def _consenting_answers(responses: list[dict], gates: dict) -> list[dict]:
    kept = []
    for response in responses:
        answers = {a["questionId"]: (a.get("answer1") or "").strip() for a in json.loads(response["answers"])}
        if all(answers.get(q) in accepted for q, accepted in gates.items()):
            kept.append(answers)
    return kept


def count_survey(cfg: dict, form: dict, responses: list[dict]) -> dict:
    questions = sorted(form["questions"], key=lambda q: q["order"])
    by_id = {q["id"]: q for q in questions}

    if form.get("id") != cfg["form_id"]:
        raise ValueError(f"Unexpected Microsoft form for {cfg['key']}")
    gates = cfg["required_answers"]
    if not gates:
        raise ValueError("Every public survey must have a consent question")
    for gate_id, accepted in gates.items():
        if gate_id not in by_id or not accepted or not set(accepted).issubset(_choices(by_id[gate_id])[0]):
            raise ValueError(f"Missing consent or eligibility question/choices for {cfg['key']}")
    kept = _consenting_answers(responses, gates)
    show_counts = len(kept) >= MIN_RESPONSES

    sections = []
    groups = {}
    for section in cfg["public_sections"]:
        current = {"title": section["title"], "questions": []}
        for question_id in section["question_ids"]:
            if question_id in gates or question_id in groups or question_id not in by_id:
                raise ValueError(f"Invalid or missing public question for {cfg['key']}")
            groups[question_id] = current
        if section["question_ids"]:
            sections.append(current)
    for q in questions:
        current = groups.get(q["id"])
        if current is None:
            continue
        title = q["title"].strip()
        given = [a[q["id"]] for a in kept if a.get(q["id"])]
        question = {"title": title, "kind": "text", "answered": len(given) if show_counts else None}
        current["questions"].append(question)
        if q["type"] != "Question.Choice":
            continue
        options, multi = _choices(q)
        question["kind"] = "multi" if multi else "single"
        if not show_counts:
            question["choices"] = options
            continue
        tally = {o: 0 for o in options}
        for raw in given:
            for pick in (_split_multi(raw, options) if multi else [raw if raw in tally else "Other"]):
                tally[pick] = tally.get(pick, 0) + 1
        question["options"] = [{"label": k, "count": v} for k, v in tally.items()]

    return {"key": cfg["key"], "name": cfg["name"], "who": cfg["who"], "title": form["title"],
            "intro": form.get("description", ""), "answer_url": cfg["answer_url"], "minutes": cfg.get("minutes"),
            "responses": len(kept), "sections": sections}


_CONTACT = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d ()-]{7,}\d")


def _count_in_range(value: object, maximum: int) -> bool:
    return type(value) is int and 0 <= value <= maximum


def _approved_survey(survey: dict, cfg: dict, raw: dict) -> bool:
    # This reference contains only the approved configuration and authored form fields.
    # Fill in only the numeric counts allowed for this survey, then compare the entire object.
    expected = count_survey(cfg, raw["form"], [])
    total = len(_consenting_answers(raw["responses"], cfg["required_answers"]))
    if type(survey["responses"]) is not int or survey["responses"] != total:
        return False
    expected["responses"] = total
    if total >= MIN_RESPONSES:
        for section, approved_section in zip(survey["sections"], expected["sections"]):
            for question, approved in zip(section["questions"], approved_section["questions"]):
                answered = question["answered"]
                if not _count_in_range(answered, total):
                    return False
                approved["answered"] = answered
                if "choices" not in approved:
                    continue
                labels = approved.pop("choices")
                options = question["options"]
                if len(options) == len(labels) + 1 and "Other" not in labels:
                    if not _count_in_range(options[-1]["count"], answered) or options[-1]["count"] == 0:
                        return False
                    labels.append("Other")
                if len(options) != len(labels):
                    return False
                counts = [option["count"] for option in options]
                if not all(_count_in_range(n, answered) for n in counts):
                    return False
                total_selections = sum(counts)
                if total_selections < answered or (approved["kind"] == "single" and total_selections != answered):
                    return False
                approved["options"] = [{"label": label, "count": n} for label, n in zip(labels, counts)]
    # JSON distinguishes true, 1, and 1.0; Python's ordinary dict equality does not.
    return json.dumps(survey, sort_keys=True) == json.dumps(expected, sort_keys=True)


def leaked(public: dict, raw_by_key: dict[str, dict], configs: list[dict]) -> list[str]:
    """Return a non-sensitive diagnostic when the public payload fails its source or shape checks."""
    failure = ["Unapproved survey data"]
    try:
        if set(public) != {"surveys"} or not isinstance(public["surveys"], list):
            return failure
        if len(public["surveys"]) != len(configs) or set(raw_by_key) != {cfg["key"] for cfg in configs}:
            return failure
        if _CONTACT.search(json.dumps(public, ensure_ascii=False)):
            return ["Possible contact details"]
        for survey, cfg in zip(public["surveys"], configs):
            if not _approved_survey(survey, cfg, raw_by_key[cfg["key"]]):
                return failure
    except (KeyError, TypeError, ValueError, IndexError):
        return failure
    return []
