#!/usr/bin/env python3
"""Build or update a Tally form from a Wilder survey plan (travellers.json / agencies.json).

Usage:  python3 tally_build.py travellers|agencies [--dry-run]

How it works, in plain words:
  * The plan lists items in order. A "section" starts a new page; a question has options or is free text.
  * Every Tally block gets a stable id made from the form key and the question text, so running the script again
    UPDATES the same form and keeps the same question ids (the results sync relies on them).
  * A "branch" (answer -> target) becomes Tally conditional logic:
      - target is a later page: hide the questions in between, then jump to that page;
      - target is a later question: hide the questions in between;
      - target is "END": show a short thank-you note, hide the questions below and disable the button.
  * The API key is read from the macOS Keychain at run time and is never printed or stored.
Only the Python standard library is used.
"""
import json, subprocess, sys, time, uuid, urllib.request, urllib.error
from pathlib import Path

HERE = Path(__file__).resolve().parent
API = "https://api.tally.so"
KEYCHAIN_SERVICE = "balasch.wilder.tally-api-key"
NS = uuid.UUID("6f1c2d3e-0000-4000-8000-00000000a11d")
END_NOTE = "Thank you. This survey is not for you, so you can close this page. Nothing has been sent."


def key():
    out = subprocess.run(["security", "find-generic-password", "-s", KEYCHAIN_SERVICE, "-w"],
                         capture_output=True, text=True)
    if out.returncode:
        sys.exit("Tally API key not found in the Keychain (service %s)." % KEYCHAIN_SERVICE)
    return out.stdout.strip()


def call(method, path, body=None):
    time.sleep(1.1)  # stay far below 100 requests per minute
    req = urllib.request.Request(API + path, method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={"Authorization": "Bearer " + key(), "Content-Type": "application/json",
                                          "User-Agent": "wilder-tally-build"})
    try:
        with urllib.request.urlopen(req) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        sys.exit("HTTP %s on %s %s: %s" % (e.code, method, path, e.read().decode()[:1500]))


def uid(formkey, *parts):
    return str(uuid.uuid5(NS, "|".join((formkey,) + parts)))


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Builder:
    def __init__(self, formkey, plan):
        self.k, self.plan = formkey, plan
        self.blocks = []          # in order
        self.questions = []       # dicts: title, item, group, blocks(list of uuids), page, options{text:uuid}, kind
        self.pages = []           # page break block uuids; index 0 = first page (no break block)
        self.page_titles = {}     # section title -> page index
        self.end_note = uid(formkey, "end-note")

    # ---- block makers
    def add(self, typ, group, gtype, payload, uuid_):
        self.blocks.append({"uuid": uuid_, "type": typ, "groupUuid": group, "groupType": gtype, "payload": payload})

    def text(self, html, tag, uuid_, hidden=False):
        p = {"html": html}
        if hidden:
            p["isHidden"] = True
        self.add(tag, uuid_, "TEXT", p, uuid_)

    def build(self):
        plan, k = self.plan, self.k
        ft = uid(k, "form-title")
        self.add("FORM_TITLE", ft, "TEXT", {"title": plan["title"], "html": esc(plan["title"])}, ft)
        d = uid(k, "form-description")
        self.text(esc(plan["description"]), "TEXT", d)
        page = 0
        items = plan["items"]
        for n, it in enumerate(items):
            if "section" in it:
                if n > 0:
                    page += 1
                    pb = uid(k, "page", it["section"])
                    self.pages.append(pb)
                    self.add("PAGE_BREAK", pb, "PAGE_BREAK", {"index": page - 1, "isFirst": page == 1, "isLast": False}, pb)
                else:
                    self.pages.append(None)
                self.page_titles[it["section"]] = page
                sid = uid(k, "section-subtitle", it["section"])
                h = uid(k, "section-title", it["section"])
                self.text("<strong>%s</strong>" % esc(it["section"]), "TEXT", h) if n > 0 else None
                if it.get("subtitle"):
                    self.text(esc(it["subtitle"]), "TEXT", sid)
            else:
                self.question(it, page)
        self.pages[-1:] and None
        # last page break flag
        pbs = [b for b in self.blocks if b["type"] == "PAGE_BREAK"]
        if pbs:
            pbs[-1]["payload"]["isLast"] = True
        self.logic()
        return self.blocks

    def question(self, it, page):
        k = self.k
        q = it["q"]
        tg = uid(k, "q", q)                  # title block and its group
        self.add("TITLE", tg, "QUESTION", {"html": esc(q) + (" *" if False else "")}, tg)
        info = {"title": q, "item": it, "page": page, "options": {}, "blocks": [tg]}
        if "options" in it:
            multi = it.get("multi")
            typ, gtype = ("CHECKBOX", "CHECKBOXES") if multi else ("MULTIPLE_CHOICE_OPTION", "MULTIPLE_CHOICE")
            og = uid(k, "opts", q)
            opts = it["options"]
            for i, o in enumerate(opts):
                ou = uid(k, "opt", q, o)
                p = {"index": i, "isFirst": i == 0, "isLast": i == len(opts) - 1, "text": o,
                     "isRequired": bool(it.get("required"))}
                self.add(typ, og, gtype, p, ou)
                info["options"][o] = ou
                info["blocks"].append(ou)
            info["group"], info["kind"] = og, typ
        else:
            long = it.get("long")
            iu = uid(k, "input", q)
            self.add("TEXTAREA" if long else "INPUT_TEXT", iu, "TEXTAREA" if long else "INPUT_TEXT",
                     {"isRequired": bool(it.get("required")), "placeholder": ""}, iu)
            info["group"], info["kind"] = iu, "TEXTAREA" if long else "INPUT_TEXT"
            info["blocks"].append(iu)
        self.questions.append(info)

    # ---- logic
    def find_target(self, target):
        """returns ('page', page_index) | ('question', index in self.questions) | ('end', None)"""
        if target == "END":
            return "end", None
        if target.startswith("section:"):
            return "page", self.page_titles[target[8:]]
        for i, q in enumerate(self.questions):
            if q["title"] == target:
                return "question", i
        raise KeyError(target)

    def cond_block(self, question, option_text, actions, tag):
        qi = question
        field = {"uuid": qi["group"], "type": "INPUT_FIELD", "questionType": qi["kind"],
                 "blockGroupUuid": qi["group"], "title": qi["title"]}
        cond = {"uuid": uid(self.k, "cond", qi["title"], option_text, tag), "type": "SINGLE",
                "payload": {"field": field, "comparison": "IS", "value": qi["options"][option_text]}}
        lg = uid(self.k, "logic", qi["title"], option_text, tag)
        acts = [{"uuid": uid(self.k, "act", qi["title"], option_text, tag, str(n)), **a} for n, a in enumerate(actions)]
        return {"uuid": lg, "type": "CONDITIONAL_LOGIC", "groupUuid": lg, "groupType": "CONDITIONAL_LOGIC",
                "payload": {"conditionals": [cond], "actions": acts, "logicalOperator": "AND", "updateUuid": None}}

    def logic(self):
        insert_after = {}   # block uuid -> list of logic blocks
        for qi, q in enumerate(self.questions):
            for opt, target in (q["item"].get("branch") or {}).items():
                kind, val = self.find_target(target)
                if kind == "end":
                    hide = [b for qq in self.questions[qi + 1:] if qq["page"] == q["page"] for b in qq["blocks"]]
                    acts = [{"type": "SHOW_BLOCKS", "payload": {"showBlocks": [self.end_note]}},
                            {"type": "HIDE_BLOCKS", "payload": {"hideBlocks": hide}}] if hide else \
                           [{"type": "SHOW_BLOCKS", "payload": {"showBlocks": [self.end_note]}}]
                    acts.append({"type": "HIDE_BUTTON_TO_DISABLE_COMPLETION"})
                    lb = self.cond_block(q, opt, acts, "end")
                else:
                    tpage = val if kind == "page" else self.questions[val]["page"]
                    stop = None if kind == "page" else val
                    hide = []
                    for j in range(qi + 1, len(self.questions)):
                        if stop is not None and j >= stop:
                            break
                        if kind == "page" and self.questions[j]["page"] >= tpage:
                            break
                        hide += self.questions[j]["blocks"]
                    acts = []
                    if hide:
                        acts.append({"type": "HIDE_BLOCKS", "payload": {"hideBlocks": hide}})
                    if tpage != q["page"]:
                        acts.append({"type": "JUMP_TO_PAGE", "payload": {"jumpToPage": self.pages[tpage]}})
                    if not acts:
                        continue
                    lb = self.cond_block(q, opt, acts, "skip")
                insert_after.setdefault(q["blocks"][-1], []).append(lb)
        out = []
        for b in self.blocks:
            out.append(b)
            out += insert_after.pop(b["uuid"], [])
        # the end note sits at the end of page 1 questions region: put it hidden right after the first branch END question
        if any(a["type"] == "SHOW_BLOCKS" for lb in out if lb["type"] == "CONDITIONAL_LOGIC" for a in lb["payload"]["actions"]):
            first = next(i for i, b in enumerate(out) if b["type"] == "CONDITIONAL_LOGIC" and
                         any(a["type"] == "SHOW_BLOCKS" for a in b["payload"]["actions"]))
            note = {"uuid": self.end_note, "type": "TEXT", "groupUuid": self.end_note, "groupType": "TEXT",
                    "payload": {"html": esc(END_NOTE), "isHidden": True}}
            out.insert(first, note)
        self.blocks = out


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("travellers", "agencies"):
        sys.exit(__doc__)
    formkey = sys.argv[1]
    plan = json.loads((HERE / (formkey + ".json")).read_text())
    b = Builder(formkey, plan)
    blocks = b.build()
    if "--dry-run" in sys.argv:
        print(json.dumps(blocks, indent=1)[:6000]); print(len(blocks), "blocks"); return
    forms_file = HERE / "tally-forms.json"
    forms = json.loads(forms_file.read_text()) if forms_file.exists() else {}
    body = {"status": "PUBLISHED", "blocks": blocks}
    if formkey in forms:
        fid = forms[formkey]["id"]
        call("PATCH", "/forms/" + fid, {"name": plan["title"], **body})
    else:
        fid = call("POST", "/forms", body)["id"]
        call("PATCH", "/forms/" + fid, {"name": plan["title"], **body})
    forms[formkey] = {"id": fid, "share_url": "https://tally.so/r/" + fid, "edit_url": "https://tally.so/forms/%s/edit" % fid}
    forms_file.write_text(json.dumps(forms, indent=1, ensure_ascii=False) + "\n")
    qfile = HERE / "tally-questions.json"
    qs = json.loads(qfile.read_text()) if qfile.exists() else {}
    qs[formkey] = {q["title"]: {"question_id": q["group"], "kind": q["kind"], "options": q["options"]} for q in b.questions}
    qfile.write_text(json.dumps(qs, indent=1, ensure_ascii=False) + "\n")
    print("OK", formkey, fid, len(blocks), "blocks")


if __name__ == "__main__":
    main()
