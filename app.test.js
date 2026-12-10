const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");

const source = readFileSync(join(__dirname, "app.js"), "utf8");

function setup({ supported = true, voices = [], decks, random = Math.random } = {}) {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        value: { direction: "target", "study-language": "vi" }[id] ?? "all",
        checked: false,
        options: [{}],
        attributes: {},
        listeners: {},
        classList: { toggle() {} },
        add(option) { this.options.push(option); },
        remove(position) { this.options.splice(position, 1); },
        addEventListener(event, callback) { this.listeners[event] = callback; },
        setAttribute(name, value) { this.attributes[name] = value; }
      });
    }
    return elements.get(id);
  }
  const spoken = [];
  let cancellations = 0;
  const speechListeners = {};
  const pageListeners = {};
  const synthesis = {
    getVoices: () => voices,
    addEventListener: (event, callback) => { speechListeners[event] = callback; },
    speak: utterance => { spoken.push(utterance); },
    cancel: () => { cancellations++; }
  };
  const context = {
    Math: Object.assign(Object.create(Math), { random }),
    FLASHCARD_DECKS: decks ?? {
      vi: [{ name: "Greetings & essentials", cards: [["Xin chào", "Hello"], ["Tạm biệt", "Goodbye"]] }],
      tl: [{ name: "Greetings & essentials", cards: [["Kumusta", "Hello"], ["Paalam", "Goodbye"]] }]
    },
    document: {
      getElementById: element,
      documentElement: {},
      querySelectorAll: () => [],
      addEventListener: (event, callback) => { pageListeners[event] = callback; }
    },
    Option: class { constructor(text, value) { this.textContent = text; this.value = value; } },
    addEventListener: (event, callback) => { pageListeners[event] = callback; },
    requestAnimationFrame: callback => callback(),
    ...(supported ? {
      speechSynthesis: synthesis,
      SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } }
    } : {})
  };
  runInNewContext(source, context);
  return {
    element, spoken,
    click: id => element(id).listeners.click(),
    change: (id, value) => { element(id).value = value; element(id).listeners.change(); },
    key: key => pageListeners.keydown({ key, target: { closest: () => false }, preventDefault() {} }),
    setVoices: value => { voices = value; speechListeners.voiceschanged(); },
    hide: () => pageListeners.pagehide(),
    cancellations: () => cancellations
  };
}

const viVoice = { lang: "vi-VN", name: "Vietnamese" };
const enVoice = { lang: "en-US", name: "English" };
const filVoice = { lang: "fil-PH", name: "Filipino" };

test("navigation is sequential by default and wraps in both directions", () => {
  const app = setup();
  app.click("next");
  assert.equal(app.element("front-text").textContent, "Tạm biệt");
  app.key("ArrowRight");
  assert.equal(app.element("front-text").textContent, "Xin chào");
  app.click("previous");
  assert.equal(app.element("front-text").textContent, "Tạm biệt");
});

test("random Next skips the current card, supports arrows, and can be turned off", () => {
  let value = 0.99;
  const app = setup({
    voices: [viVoice, enVoice],
    decks: { vi: [{ name: "Greetings & essentials", cards: [["A", "a"], ["B", "b"], ["C", "c"], ["D", "d"]] }] },
    random: () => value
  });
  app.element("random-next").checked = true;
  app.click("card");
  app.click("listen");
  app.click("next");
  assert.equal(app.element("front-text").textContent, "D");
  assert.equal(app.element("position").textContent, "4 / 4");
  assert.equal(app.element("progress").value, 4);
  assert.equal(app.element("card").attributes["aria-pressed"], "false");
  app.click("listen");
  app.key("ArrowRight");
  assert.equal(app.cancellations(), 2);
  assert.equal(app.element("front-text").textContent, "C");
  value = 0;
  app.key("ArrowRight");
  assert.equal(app.element("front-text").textContent, "D");
  app.click("previous");
  assert.equal(app.element("front-text").textContent, "C");
  app.key("ArrowLeft");
  assert.equal(app.element("front-text").textContent, "B");
  app.element("random-next").checked = false;
  app.click("next");
  assert.equal(app.element("front-text").textContent, "C");
});

test("random Next stays within the topic and handles a single-card deck", () => {
  const app = setup({
    decks: { vi: [
      { name: "Greetings & essentials", cards: [["A", "a"], ["B", "b"]] },
      { name: "Animals", cards: [["C", "c"]] }
    ] },
    random: () => 0.99
  });
  app.element("random-next").checked = true;
  app.change("topic", "0");
  app.click("next");
  assert.equal(app.element("front-text").textContent, "B");
  app.click("next");
  assert.equal(app.element("front-text").textContent, "A");
  app.change("topic", "1");
  app.click("next");
  assert.equal(app.element("front-text").textContent, "C");
  assert.equal(app.element("position").textContent, "1 / 1");
});

test("switching study language loads Tagalog and keeps the page toggle paired with English", () => {
  const app = setup({ voices: [enVoice, viVoice, filVoice] });
  assert.equal(app.element("ui-language").textContent, "Tiếng Việt");
  app.click("ui-language");
  assert.equal(app.element("ui-language").textContent, "English");
  app.change("study-language", "tl");
  assert.equal(app.element("front-text").textContent, "Kumusta");
  assert.equal(app.element("front-text").lang, "tl");
  assert.equal(app.element("front-language").textContent, "Tagalog");
  assert.equal(app.element("back-language").textContent, "Ingles");
  assert.equal(app.element("topic-name").textContent, "Pagbati at mahahalagang salita");
  assert.equal(app.element("listen").textContent, "Pakinggan");
  app.click("listen");
  assert.equal(app.spoken[0].text, "Kumusta");
  assert.equal(app.spoken[0].voice, filVoice);
  app.click("ui-language");
  assert.equal(app.element("ui-language").textContent, "Tagalog");
  assert.equal(app.element("direction-target").textContent, "Tagalog");
  assert.equal(app.element("eyebrow").textContent, "Tagalog & English");
});

test("a missing Tagalog voice disables speech", () => {
  const app = setup({ voices: [enVoice, viVoice] });
  app.change("study-language", "tl");
  assert.equal(app.element("listen").disabled, true);
  assert.match(app.element("speech-note").textContent, /No Tagalog voice/);
});

test("speech uses the visible card language, not the interface language", () => {
  const app = setup({ voices: [enVoice, viVoice] });
  app.click("ui-language");
  assert.match(app.element("speech-note").textContent, /Không bảo đảm/);
  app.click("listen");
  assert.equal(app.spoken[0].text, "Xin chào");
  assert.equal(app.spoken[0].voice, viVoice);
  assert.equal(app.element("card").attributes["aria-pressed"], "false");
  app.click("card");
  assert.equal(app.cancellations(), 1);
  app.click("listen");
  assert.equal(app.spoken[1].text, "Hello");
  assert.equal(app.spoken[1].lang, "en-US");
  app.click("next");
  assert.equal(app.cancellations(), 2);
  assert.equal(app.element("listen").textContent, "Nghe");
});

test("missing voices disable speech without substituting a different language", () => {
  const app = setup({ voices: [enVoice] });
  assert.equal(app.element("listen").disabled, true);
  assert.match(app.element("speech-note").textContent, /No Vietnamese voice/);
  app.setVoices([enVoice, viVoice]);
  assert.equal(app.element("listen").disabled, false);
  assert.match(app.element("speech-note").textContent, /Southern accent is not guaranteed/);
  app.setVoices([viVoice]);
  app.click("card");
  assert.equal(app.element("listen").disabled, true);
  assert.match(app.element("speech-note").textContent, /No English voice/);
});

test("unsupported browsers show a translated explanation", () => {
  const app = setup({ supported: false });
  assert.equal(app.element("listen").disabled, true);
  assert.match(app.element("speech-note").textContent, /not supported/);
  app.click("ui-language");
  assert.match(app.element("speech-note").textContent, /không hỗ trợ/);
});

test("stop, completion, playback errors, and stale events keep controls consistent", () => {
  const app = setup({ voices: [viVoice, enVoice] });
  app.click("listen");
  const first = app.spoken[0];
  assert.equal(app.element("listen").textContent, "Stop audio");
  app.click("listen");
  assert.equal(app.element("listen").textContent, "Listen");
  app.click("listen");
  first.onerror();
  assert.equal(app.element("listen").textContent, "Stop audio");
  app.spoken[1].onerror();
  assert.match(app.element("speech-note").textContent, /could not be played/);
  app.click("listen");
  app.spoken[2].onend();
  assert.equal(app.element("listen").textContent, "Listen");
  app.click("listen");
  app.hide();
  assert.equal(app.cancellations(), 2);
});

test("direction, topic, and shuffle changes cancel active playback", () => {
  const app = setup({ voices: [viVoice, enVoice] });
  app.click("listen");
  app.change("direction", "en");
  app.click("listen");
  assert.equal(app.spoken[1].text, "Hello");
  app.change("topic", "0");
  app.click("listen");
  app.click("shuffle");
  assert.equal(app.cancellations(), 3);
  assert.equal(app.element("listen").textContent, "Listen");
});
