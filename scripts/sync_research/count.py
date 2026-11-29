"""Turn raw survey answers into public totals. Pure functions: no network, no files.

What goes public, per question:
- a one-click question (Microsoft Forms "Choice"): how many people picked each option;
- a free-text question: only how many people wrote something, never the text.
Questions listed in `never_publish` (consent, contact details) are left out entirely, and an answer
counts only if the person said "Yes" to every question listed in `counts_only_if_yes`.

Two more guards keep any single person from being recognisable:
- Below MIN_RESPONSES answers, no option counts are published at all: with 2 answers, a friend who knows
  one of the two people could read off what that person picked.
- leaked() checks the finished public data for any free text a person typed (a story, an email, a phone
  number, an "Other" answer). sync-research refuses to write the file if it finds one.
"""
from __future__ import annotations

import json
import re

MIN_RESPONSES = 5


def _starts(title: str, prefixes: list[str]) -> bool:
    return any(title.strip().startswith(p) for p in prefixes)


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
    return picked + (["Other"] if leftover else [])


def count_survey(cfg: dict, form: dict, responses: list[dict]) -> dict:
    questions = sorted(form["questions"], key=lambda q: q["order"])
    by_id = {q["id"]: q for q in questions}

    def answers_of(resp: dict) -> dict[str, str]:
        return {a["questionId"]: (a.get("answer1") or "").strip() for a in json.loads(resp["answers"])}

    gate_ids = [q["id"] for q in questions if _starts(q["title"], cfg.get("counts_only_if_yes", []))]
    kept = [a for a in map(answers_of, responses) if all(a.get(g) == "Yes" for g in gate_ids)]

    sections, current = [], None
    starts = {s["starts_at"]: s["title"] for s in cfg.get("sections", [])}
    for q in questions:
        title = q["title"].strip()
        if _starts(title, cfg.get("never_publish", [])):
            continue
        for prefix, heading in starts.items():
            if title.startswith(prefix):
                current = {"title": heading, "questions": []}
                sections.append(current)
        if current is None:
            current = {"title": "", "questions": []}
            sections.append(current)

        given = [a[q["id"]] for a in kept if a.get(q["id"])]
        if q["type"] == "Question.Choice":
            options, multi = _choices(q)
            tally = {o: 0 for o in options}
            for raw in given:
                for pick in (_split_multi(raw, options) if multi else [raw if raw in tally else "Other"]):
                    tally[pick] = tally.get(pick, 0) + 1
            current["questions"].append({"title": title, "kind": "multi" if multi else "single",
                                         "answered": len(given),
                                         "options": [{"label": k, "count": v} for k, v in tally.items()]})
        else:
            current["questions"].append({"title": title, "kind": "text", "answered": len(given)})

    if len(kept) < MIN_RESPONSES:
        for sec in sections:
            for q in sec["questions"]:
                if "options" in q:
                    q["choices"] = [o["label"] for o in q.pop("options")]
                q["answered"] = None

    return {"key": cfg["key"], "name": cfg["name"], "who": cfg["who"], "title": form["title"],
            "intro": form.get("description", ""), "answer_url": cfg["answer_url"], "minutes": cfg["minutes"],
            "responses": len(kept), "sections": sections}


_CONTACT = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d ()-]{7,}\d")


def leaked(public: dict, raw_by_key: dict[str, dict]) -> list[str]:
    """Every piece of typed text from the raw answers that appears in the public data. Must be empty."""
    text = json.dumps(public, ensure_ascii=False)
    allowed = set()
    for raw in raw_by_key.values():
        for q in raw["form"]["questions"]:
            allowed.add(q["title"].strip())
            allowed.update(_choices(q)[0])
    found = []
    for raw in raw_by_key.values():
        for resp in raw["responses"]:
            for a in json.loads(resp["answers"]):
                v = (a.get("answer1") or "").strip()
                for piece in [v, *v.split(";")]:
                    piece = piece.strip()
                    if len(piece) >= 4 and piece not in allowed and piece in text:
                        found.append(piece[:40])
    found += _CONTACT.findall(text)
    return found
