const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");

const context = {};
for (const file of ["vocabulary.js", "vocabulary-tl.js"]) {
  runInNewContext(readFileSync(join(__dirname, file), "utf8"), context);
}
const decks = context.FLASHCARD_DECKS;

test("both study languages are available", () => {
  assert.deepEqual(Object.keys(decks).sort(), ["tl", "vi"]);
});

for (const [language, topics] of Object.entries(decks)) {
  test(`${language}: the deck contains exactly 1,000 pairs across 20 topics of 50`, () => {
    assert.equal(topics.length, 20);
    assert.equal(new Set(topics.map(topic => topic.name)).size, 20);
    for (const topic of topics) {
      assert.ok(topic.name.trim());
      assert.equal(topic.cards.length, 50, topic.name);
    }
    assert.equal(topics.flatMap(topic => topic.cards).length, 1000);
  });

  test(`${language}: every pair has two nonempty, trimmed, NFC-normalized strings`, () => {
    for (const topic of topics) {
      for (const pair of topic.cards) {
        assert.equal(pair.length, 2, topic.name);
        for (const text of pair) {
          assert.equal(typeof text, "string");
          assert.ok(text.length > 0, topic.name);
          assert.equal(text, text.trim());
          assert.equal(text, text.normalize("NFC"));
          assert.ok(!text.includes("\uFFFD"), `Invalid character in ${text}`);
        }
      }
    }
  });

  test(`${language}: entries are distinct, ignoring case and punctuation`, () => {
    const seen = new Set();
    for (const [entry] of topics.flatMap(topic => topic.cards)) {
      const key = entry.toLocaleLowerCase(language).replace(/[^\p{L}\p{N}\s]/gu, "").trim();
      assert.ok(!seen.has(key), `Duplicate ${language} entry: ${entry}`);
      seen.add(key);
    }
    assert.equal(seen.size, 1000);
  });
}

test("decks share the same topics in the same order", () => {
  assert.deepEqual(decks.tl.map(topic => topic.name), decks.vi.map(topic => topic.name));
});
