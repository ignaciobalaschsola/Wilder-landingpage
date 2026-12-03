"""Read the Wilder surveys from Tally and hand them over in the same shape count.py already knows.

Why the reshaping: count.py (the privacy rules: no counts under 5 answers, never any typed text) was written for
Microsoft Forms. Rather than touch those rules, this file turns Tally's data into Microsoft's shape:
    form      = {"id", "title", "description", "questions": [{"id", "title", "type", "order", "questionInfo"}]}
    responses = [{"answers": '[{"questionId": ..., "answer1": "A;B;"}]'}]
Example: a Tally tick-all answer ["Group chat", "Date poll"] becomes answer1 "Group chat;Date poll;".

The key comes from the environment variable TALLY_API_KEY (a GitHub secret in the hourly job), or from the Mac's
Keychain item balasch.wilder.tally-api-key when run by hand. It is never printed or written anywhere.
"""
from __future__ import annotations

import json
import os
import subprocess
import time
import urllib.request

API = "https://api.tally.so"
CHOICE_TYPES = {"MULTIPLE_CHOICE": 1, "DROPDOWN": 1, "CHECKBOXES": 2, "MULTI_SELECT": 2}


def _key() -> str:
    key = os.environ.get("TALLY_API_KEY")
    if not key:
        key = subprocess.run(["security", "find-generic-password", "-s", "balasch.wilder.tally-api-key", "-w"],
                             capture_output=True, text=True, check=True).stdout.strip()
    return key


def _get(path: str, key: str) -> dict:
    req = urllib.request.Request(API + path, headers={"Authorization": f"Bearer {key}", "Accept": "application/json",
                                                       "User-Agent": "wilder-survey-sync/1.0"})
    for wait in (2, 5, 15, None):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429 or wait is None:
                raise
            time.sleep(wait)


def _options(blocks: list[dict]) -> dict[str, list[str]]:
    """question group uuid -> option texts, in form order."""
    out: dict[str, list[str]] = {}
    for b in blocks:
        if b.get("type") in ("MULTIPLE_CHOICE_OPTION", "CHECKBOX", "DROPDOWN_OPTION", "MULTI_SELECT_OPTION"):
            out.setdefault(b["groupUuid"], []).append((b.get("payload") or {}).get("text", ""))
    return out


def _answer_text(answer, option_text: dict[str, str], multi: bool = True) -> str:
    """Tally answers are a string, a number, or a list of option ids (choices, even one-choice questions).
    Tick-all answers become 'A;B;' like Microsoft Forms; a one-choice answer stays plain 'A'."""
    if answer is None:
        return ""
    if isinstance(answer, list):
        parts = []
        for a in answer:
            if isinstance(a, dict):
                a = a.get("text") or a.get("value") or a.get("id") or ""
            parts.append(option_text.get(str(a), str(a)))
        return "".join(p + ";" for p in parts) if multi else (parts[0] if parts else "")
    if isinstance(answer, dict):
        return str(answer.get("text") or answer.get("value") or "")
    return option_text.get(str(answer), str(answer))


def fetch_form(form_id: str, key: str) -> dict:
    form = _get(f"/forms/{form_id}", key)
    blocks = form.get("blocks", [])
    options = _options(blocks)
    option_text = {b["uuid"]: (b.get("payload") or {}).get("text", "") for b in blocks if b.get("groupUuid") in options}

    subs, page, questions = [], 1, []
    while True:
        data = _get(f"/forms/{form_id}/submissions?filter=completed&limit=500&page={page}", key)
        questions = data.get("questions") or questions
        subs += data.get("submissions", [])
        if not data.get("hasMore"):
            break
        page += 1

    ms_questions = []
    for order, q in enumerate(questions):
        group = next((f.get("blockGroupUuid") or f.get("uuid") for f in q.get("fields", []) if f), None) or q["id"]
        kind = CHOICE_TYPES.get(q.get("type"))
        ms_questions.append({
            "id": q["id"], "title": (q.get("title") or "").strip(), "order": order,
            "type": "Question.Choice" if kind else "Question.TextField",
            "questionInfo": json.dumps({"Choices": [{"Description": o} for o in options.get(group, [])],
                                        "ChoiceType": kind} if kind else {})})
    multi = {q["id"]: CHOICE_TYPES.get(q.get("type")) == 2 for q in questions}
    responses = [{"answers": json.dumps([{"questionId": r["questionId"],
                                          "answer1": _answer_text(r.get("answer"), option_text, multi.get(r["questionId"], False))}
                                         for r in s.get("responses", [])], ensure_ascii=False)} for s in subs]
    return {"form": {"id": form_id, "title": form.get("name", ""), "description": "", "questions": ms_questions},
            "responses": responses}


def fetch_forms(form_ids: dict[str, str]) -> dict[str, dict]:
    key = _key()
    try:
        return {name: fetch_form(fid, key) for name, fid in form_ids.items()}
    finally:
        del key
