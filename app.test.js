const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");

const source = readFileSync(join(__dirname, "app.js"), "utf8");

function setup({ supported = true, voices = [] } = {}) {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        value: id === "direction" ? "vi" : "all",
        options: [{}],
        attributes: {},
        listeners: {},
        classList: { toggle() {} },
        add(option) { this.options.push(option); },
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
    FLASHCARD_TOPICS: [{ name: "Greetings & essentials", cards: [["Xin chào", "Hello"], ["Tạm biệt", "Goodbye"]] }],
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
    } : {})
  };
  runInNewContext(source, context);
  return {
    element, spoken,
    click: id => element(id).listeners.click(),
    change: (id, value) => { element(id).value = value; element(id).listeners.change(); },
    setVoices: value => { voices = value; speechListeners.voiceschanged(); },
    hide: () => pageListeners.pagehide(),
    cancellations: () => cancellations
  };
}

const viVoice = { lang: "vi-VN", name: "Vietnamese" };
const enVoice = { lang: "en-US", name: "English" };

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
