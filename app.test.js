const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");

const source = readFileSync(join(__dirname, "app.js"), "utf8");

function setup({ supported = true, voices = [], cloud } = {}) {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        value: { direction: "target", "study-language": "vi" }[id] ?? "all",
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
  const audio = [];
  const context = {
    FLASHCARD_DECKS: {
      vi: [{ name: "Greetings & essentials", cards: [["Xin chào", "Hello"], ["Tạm biệt", "Goodbye"]] }],
      tl: [{ name: "Greetings & essentials", cards: [["Kumusta", "Hello"], ["Paalam", "Goodbye"]] }]
    },
    document: {
      getElementById: element,
      documentElement: {},
      querySelectorAll: () => [],
      addEventListener() {}
    },
    Option: class { constructor(text, value) { this.textContent = text; this.value = value; } },
    addEventListener: (event, callback) => { pageListeners[event] = callback; },
    requestAnimationFrame: callback => callback(),
    ...(supported ? {
      speechSynthesis: synthesis,
      SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } }
    } : {}),
    ...(cloud ? {
      location: { protocol: "http:" },
      URLSearchParams,
      fetch: async url => {
        assert.equal(url, "api/tts/status");
        return { ok: true, json: async () => cloud };
      },
      Audio: class {
        constructor(src) { this.src = src; this.paused = false; audio.push(this); }
        play() { return Promise.resolve(); }
        pause() { this.paused = true; }
      }
    } : {})
  };
  runInNewContext(source, context);
  return {
    element, spoken, audio,
    click: id => element(id).listeners.click(),
    change: (id, value) => { element(id).value = value; element(id).listeners.change(); },
    setVoices: value => { voices = value; speechListeners.voiceschanged(); },
    hide: () => pageListeners.pagehide(),
    cancellations: () => cancellations
  };
}

const viVoice = { lang: "vi-VN", name: "Vietnamese" };
const enVoice = { lang: "en-US", name: "English" };
const filVoice = { lang: "fil-PH", name: "Filipino" };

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

test("the backend's Google Cloud voices replace device voices when enabled", async () => {
  const app = setup({ voices: [], cloud: { enabled: true } });
  assert.equal(app.element("listen").disabled, true);
  await new Promise(setImmediate);
  assert.equal(app.element("listen").disabled, false);
  assert.match(app.element("speech-note").textContent, /Google Cloud Vietnamese voice\. A Southern accent/);
  app.click("listen");
  assert.equal(app.audio[0].src, "api/tts?lang=vi&text=Xin+ch%C3%A0o");
  assert.equal(app.element("listen").textContent, "Stop audio");
  app.click("card");
  assert.equal(app.audio[0].paused, true);
  assert.match(app.element("speech-note").textContent, /Google Cloud English voice/);
  app.click("listen");
  assert.equal(app.audio[1].src, "api/tts?lang=en&text=Hello");
  app.audio[0].onerror();
  assert.equal(app.element("listen").textContent, "Stop audio");
  app.audio[1].onerror();
  assert.equal(app.element("listen").textContent, "Listen");
  assert.match(app.element("speech-note").textContent, /Check your connection/);
  app.click("listen");
  app.audio[2].onended();
  assert.equal(app.element("listen").textContent, "Listen");
  assert.equal(app.spoken.length, 0);
});

test("a backend without an API key keeps using device voices", async () => {
  const app = setup({ voices: [viVoice], cloud: { enabled: false } });
  await new Promise(setImmediate);
  app.click("listen");
  assert.equal(app.spoken[0].voice, viVoice);
  assert.equal(app.audio.length, 0);
});