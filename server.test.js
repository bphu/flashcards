const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { crc32 } = require("node:zlib");
const { createServer, generateAllAudio, DEFAULT_VOICES } = require("./server.js");

async function start(t, options = {}) {
  const cacheDir = options.cacheDir ?? await fs.mkdtemp(path.join(os.tmpdir(), "flashcards-tts-"));
  if (!options.cacheDir) t.after(() => fs.rm(cacheDir, { recursive: true, force: true }));
  const calls = [];
  const synthesize = options.synthesize === null ? null : async ({ text, voice }) => {
    calls.push({ text, voice: voice.name });
    await new Promise(resolve => setTimeout(resolve, 10));
    return Buffer.from(`mp3:${voice.name}:${text}`);
  };
  const server = await createServer({ cacheDir, synthesize, monthlyLimit: options.monthlyLimit });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const speak = (lang, text) => fetch(`${base}/api/tts?${new URLSearchParams({ lang, text })}`);
  return { base, cacheDir, calls, speak };
}

function readZip(buffer) {
  const entries = {};
  let offset = 0;
  while (buffer.readUInt32LE(offset) === 0x04034b50) {
    const crc = buffer.readUInt32LE(offset + 14);
    const size = buffer.readUInt32LE(offset + 18);
    const nameLength = buffer.readUInt16LE(offset + 26);
    const name = buffer.toString("utf8", offset + 30, offset + 30 + nameLength);
    const data = buffer.subarray(offset + 30 + nameLength, offset + 30 + nameLength + size);
    assert.equal(crc32(data), crc, name);
    entries[name] = data;
    offset += 30 + nameLength + size;
  }
  assert.equal(buffer.readUInt16LE(buffer.length - 12), Object.keys(entries).length);
  return entries;
}

test("synthesizes a flashcard phrase once, saves it, and serves it from the cache after restart", async t => {
  const first = await start(t);
  const responses = await Promise.all([first.speak("vi", "Xin chào"), first.speak("vi", "Xin chào")]);
  assert.deepEqual(responses.map(response => response.status), [200, 200]);
  assert.equal(responses[0].headers.get("content-type"), "audio/mpeg");
  assert.equal(Buffer.from(await responses[1].arrayBuffer()).toString(), "mp3:vi-VN-Wavenet-A:Xin chào");
  assert.deepEqual(first.calls, [{ text: "Xin chào", voice: "vi-VN-Wavenet-A" }]);
  assert.equal((await first.speak("vi", "Xin chào")).headers.get("x-tts-cache"), "hit");

  const manifest = JSON.parse(await fs.readFile(path.join(first.cacheDir, "manifest.json"), "utf8"));
  const [file] = Object.keys(manifest.entries);
  assert.match(file, /^vi\/xin-chao-[0-9a-f]{10}\.mp3$/);
  assert.equal(manifest.entries[file].text, "Xin chào");

  const restarted = await start(t, { cacheDir: first.cacheDir, synthesize: null });
  const cached = await restarted.speak("vi", "Xin chào");
  assert.equal(cached.status, 200);
  assert.equal(cached.headers.get("x-tts-cache"), "hit");
  assert.equal((await restarted.speak("vi", "Cảm ơn")).status, 503);
  const status = await (await fetch(`${restarted.base}/api/tts/status`)).json();
  assert.equal(status.enabled, false);
  assert.equal(status.usage.characters, 8);
});

test("only flashcard phrases within the monthly character limit are synthesized", async t => {
  const app = await start(t, { monthlyLimit: 10 });
  assert.equal((await app.speak("xx", "Hello")).status, 400);
  assert.equal((await app.speak("vi", "Hello")).status, 404);
  assert.equal((await app.speak("en", "Something that is not a card")).status, 404);
  assert.equal((await app.speak("tl", "Kumusta")).status, 200);
  const limited = await app.speak("en", "Hello");
  assert.equal(limited.status, 429);
  assert.match((await limited.json()).error, /monthly/);
  assert.deepEqual(app.calls.map(call => call.text), ["Kumusta"]);
});

test("downloads saved audio as a zip with an index", async t => {
  const app = await start(t);
  await app.speak("vi", "Xin chào");
  await app.speak("en", "Hello");
  const response = await fetch(`${app.base}/api/tts/download?lang=vi`);
  assert.equal(response.headers.get("content-type"), "application/zip");
  assert.match(response.headers.get("content-disposition"), /flashcard-audio-vi-\d{4}-\d{2}-\d{2}\.zip/);
  const entries = readZip(Buffer.from(await response.arrayBuffer()));
  const audio = Object.keys(entries).filter(name => name.endsWith(".mp3"));
  assert.equal(audio.length, 1);
  assert.equal(entries[audio[0]].toString(), "mp3:vi-VN-Wavenet-A:Xin chào");
  assert.match(entries["index.csv"].toString(), new RegExp(`vi,Xin chào,${audio[0]},vi-VN-Wavenet-A`));
  assert.equal(JSON.parse(entries["manifest.json"])[audio[0]].text, "Xin chào");

  const all = readZip(Buffer.from(await (await fetch(`${app.base}/api/tts/download`)).arrayBuffer()));
  assert.equal(Object.keys(all).filter(name => name.endsWith(".mp3")).length, 2);
});

test("serves the app files but nothing else from the project folder", async t => {
  const app = await start(t);
  const page = await fetch(`${app.base}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Little by little/);
  assert.equal((await fetch(`${app.base}/server.js`)).status, 404);
  assert.equal((await fetch(`${app.base}/audio-cache/manifest.json`)).status, 404);
});

test("generates every unique phrase once and resumes entirely from the disk cache", async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "flashcards-decks-"));
  const cacheDir = path.join(root, "audio-cache");
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, "vocabulary.js"), `globalThis.FLASHCARD_DECKS = { vi: [
    { cards: [["Xin chào", "Hello"], ["Tạm biệt", "Goodbye"], ["Xin chào", "Hello"]] }
  ] };`);
  await fs.writeFile(path.join(root, "vocabulary-tl.js"), `globalThis.FLASHCARD_DECKS.tl = [
    { cards: [["Kumusta", "Hello"], ["Paalam", "Goodbye"]] }
  ];`);
  const calls = [];
  const options = {
    root, cacheDir, voices: DEFAULT_VOICES, monthlyLimit: 1000,
    synthesize: async ({ text, voice }) => {
      calls.push({ text, voice: voice.name });
      return Buffer.from(`mp3:${voice.name}:${text}`);
    }
  };
  const progress = [];
  const result = await generateAllAudio({ ...options, onProgress: item => progress.push(item) });
  assert.deepEqual(result, {
    total: 6, generated: 6, cached: 0,
    usage: { month: result.usage.month, characters: 41, limit: 1000 }
  });
  assert.equal(progress.length, 6);
  assert.equal(progress.at(-1).completed, 6);
  assert.equal(new Set(calls.map(call => `${call.voice}:${call.text}`)).size, 6);
  const manifest = JSON.parse(await fs.readFile(path.join(cacheDir, "manifest.json"), "utf8"));
  assert.equal(Object.keys(manifest.entries).length, 6);

  const resumed = await generateAllAudio(options);
  assert.equal(resumed.generated, 0);
  assert.equal(resumed.cached, 6);
  assert.equal(calls.length, 6);
});
