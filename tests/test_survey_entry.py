"""The entry links must reach the current study even when JavaScript is unavailable."""
from html.parser import HTMLParser
import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]


class SurveyLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and "data-survey" in attrs:
            self.links.append((attrs["data-survey"], attrs.get("href")))


class SurveyEntryTests(unittest.TestCase):
    def test_static_links_match_current_forms(self):
        forms = json.loads((ROOT / "research/config.json").read_text())["surveys"]
        expected = {form["key"]: form["answer_url"] for form in forms}
        pages = {"index.html": set(expected), "story.html": {"travellers"}}
        for filename, audiences in pages.items():
            parser = SurveyLinks()
            parser.feed((ROOT / filename).read_text())
            study_links = [(key, href) for key, href in parser.links if key in expected]
            self.assertEqual({key for key, _ in study_links}, audiences)
            for key, href in study_links:
                with self.subTest(page=filename, audience=key):
                    self.assertEqual(href, expected[key])
        public = json.loads((ROOT / "data/research.json").read_text())
        self.assertEqual({s["key"]: s["answer_url"] for s in public["surveys"]}, expected)
