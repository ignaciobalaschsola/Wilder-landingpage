const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

test("each reel opens with a distinct joke of at most ten words", () => {
  const file = join(__dirname, "../data/reel-catalog.js");
  const window = {};
  runInNewContext(readFileSync(file, "utf8"), { window });
  const words = new Intl.Segmenter("en", { granularity: "word" });
  const captions = new Set();
  for (const { id, joke } of window.wilderReelCatalog) {
    const count = [...words.segment(joke)].filter(word => word.isWordLike).length;
    assert.ok(count >= 1 && count <= 10, id + " has " + count + " words");
    assert.ok(!captions.has(joke), id + " repeats a caption");
    captions.add(joke);
  }
});
