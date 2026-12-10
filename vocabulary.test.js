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
  test(`${language}: the deck contains exactly 1,050 pairs across 21 topics of 50`, () => {
    assert.equal(topics.length, 21);
    assert.equal(new Set(topics.map(topic => topic.name)).size, 21);
    for (const topic of topics) {
      assert.ok(topic.name.trim());
      assert.equal(topic.cards.length, 50, topic.name);
    }
    assert.equal(topics.flatMap(topic => topic.cards).length, 1050);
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
    assert.equal(seen.size, 1050);
  });
}

test("decks share the same topics in the same order", () => {
  assert.deepEqual(decks.tl.map(topic => topic.name), decks.vi.map(topic => topic.name));
});

test("both decks include 50 common verbs with matching English meanings", () => {
  const vietnamese = decks.vi.find(topic => topic.name === "Common verbs");
  const tagalog = decks.tl.find(topic => topic.name === "Common verbs");
  assert.ok(vietnamese);
  assert.ok(tagalog);
  assert.equal(vietnamese.cards.length, 50);
  assert.equal(tagalog.cards.length, 50);
  assert.deepEqual(tagalog.cards.map(([, meaning]) => meaning), vietnamese.cards.map(([, meaning]) => meaning));
});
