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
        parser = SurveyLinks()
        parser.feed((ROOT / "index.html").read_text())
        expected = {form["key"]: form["answer_url"] for form in forms}
        self.assertEqual({key for key, _ in parser.links}, set(expected))
        for key, href in parser.links:
            with self.subTest(audience=key, href=href):
                self.assertEqual(href, expected[key])
