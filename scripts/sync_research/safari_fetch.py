"""Fetch survey questions and raw answers from Microsoft Forms through Ignacio's logged-in Safari.

Microsoft Forms only hands out answers to the form's owner, and the login lives in his Safari. So this
module opens one Safari tab on forms.cloud.microsoft, runs fetch() inside it (the browser adds the login
cookies), reads the result back through AppleScript, and closes the tab. It touches nothing else in
Safari: it addresses only the window it opened, never the front window, and never brings Safari forward.
"""
from __future__ import annotations

import json
import os
import subprocess
import tempfile
import time
from pathlib import Path

CLAIM = Path("/tmp/claude-safari.claim")
START_PAGE = "https://forms.cloud.microsoft/"

_RUN_JS = """on run argv
set W to (item 1 of argv) as integer
set js to read POSIX file (item 2 of argv) as «class utf8»
tell application "Safari" to return (do JavaScript js in current tab of window id W)
end run
"""


class FetchError(RuntimeError):
    pass


def _osascript(script: str, *args: str) -> str:
    with tempfile.NamedTemporaryFile("w", suffix=".applescript", delete=False) as f:
        f.write(script)
    try:
        out = subprocess.run(["osascript", f.name, *args], capture_output=True, text=True, timeout=60)
    finally:
        os.unlink(f.name)
    if out.returncode != 0:
        raise FetchError(out.stderr.strip())
    return out.stdout.rstrip("\n")


def _js(window: int, code: str) -> str:
    with tempfile.NamedTemporaryFile("w", suffix=".applescript", delete=False) as s, \
         tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as j:
        s.write(_RUN_JS)
        j.write(code)
    try:
        out = subprocess.run(["osascript", s.name, str(window), j.name], capture_output=True, text=True, timeout=60)
    finally:
        os.unlink(s.name)
        os.unlink(j.name)
    if out.returncode != 0:
        raise FetchError(out.stderr.strip())
    return out.stdout.rstrip("\n")


def _claim() -> None:
    if CLAIM.exists():
        try:
            other = json.loads(CLAIM.read_text())
            os.kill(int(other.get("pid", 0)), 0)  # raises if that process is gone
            raise FetchError(f"Safari is claimed by another agent: {other.get('purpose')}")
        except (ProcessLookupError, ValueError, json.JSONDecodeError):
            pass  # stale claim from a process that no longer exists
    CLAIM.write_text(json.dumps({"session": "sync-research", "pid": os.getpid(),
                                 "since": time.strftime("%Y-%m-%dT%H:%M:%S"), "purpose": "Wilder survey answers"}))


def _release() -> None:
    try:
        if json.loads(CLAIM.read_text()).get("pid") == os.getpid():
            CLAIM.unlink()
    except (FileNotFoundError, json.JSONDecodeError):
        pass


def fetch_forms(api_base: str, form_ids: dict[str, str]) -> dict[str, dict]:
    """Return {key: {"form": <form with questions>, "responses": [<raw response>, ...]}}."""
    _claim()
    window = None
    try:
        window = int(_osascript('tell application "Safari"\nmake new document\nreturn id of front window\nend tell'))
        _osascript('on run argv\ntell application "Safari" to set URL of current tab of window id '
                   '((item 1 of argv) as integer) to (item 2 of argv)\nend run', str(window), START_PAGE)
        for _ in range(30):
            time.sleep(1)
            if _js(window, "document.readyState") == "complete":
                break
        start = f"""(function(){{window.__sr=null;const base={json.dumps(api_base)};const ids={json.dumps(form_ids)};
const out={{}};const get=u=>fetch(u,{{credentials:'include'}}).then(r=>{{if(!r.ok)throw new Error(r.status+' '+u);return r.json()}});
Promise.all(Object.entries(ids).map(([k,id])=>Promise.all([
  get(base+"forms('"+id+"')?$expand=questions($expand=choices)"),
  get(base+"forms('"+id+"')/responses?$top=5000")]).then(([f,r])=>{{out[k]={{form:f,responses:r.value}}}})))
.then(()=>window.__sr=JSON.stringify(out)).catch(e=>window.__sr='ERROR '+e.message);return 'started'}})()"""
        _js(window, start)
        for _ in range(60):
            time.sleep(1)
            got = _js(window, "(function(){return window.__sr||''})()")
            if got:
                break
        else:
            raise FetchError("Forms did not answer within 60 s")
        if got.startswith("ERROR"):
            raise FetchError(f"{got} (is Ignacio still logged in to Microsoft Forms in Safari?)")
        return json.loads(got)
    finally:
        if window is not None:
            try:
                _osascript(f'tell application "Safari" to close current tab of window id {window}')
            except FetchError:
                pass
        _release()
