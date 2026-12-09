"use strict";

const http = require("node:http");
const fs = require("node:fs/promises");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { runInNewContext } = require("node:vm");
const { crc32 } = require("node:zlib");

const GOOGLE_TTS_URL = "https://texttospeech.googleapis.com/v1/text:synthesize";
const DEFAULT_VOICES = {
  vi: { languageCode: "vi-VN", name: "vi-VN-Wavenet-A" },
  tl: { languageCode: "fil-PH", name: "fil-PH-Wavenet-A" },
  en: { languageCode: "en-US", name: "en-US-Wavenet-F" }
};
const STATIC_FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
  "/vocabulary.js": ["vocabulary.js", "text/javascript; charset=utf-8"],
  "/vocabulary-tl.js": ["vocabulary-tl.js", "text/javascript; charset=utf-8"]
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function loadPhrases(root = __dirname) {
  const context = {};
  for (const file of ["vocabulary.js", "vocabulary-tl.js"]) {
    runInNewContext(readFileSync(path.join(root, file), "utf8"), context);
  }
  const phrases = { en: new Set() };
  for (const [language, topics] of Object.entries(context.FLASHCARD_DECKS)) {
    phrases[language] = new Set();
    for (const [target, en] of topics.flatMap(topic => topic.cards)) {
      phrases[language].add(target);
      phrases.en.add(en);
    }
  }
  return phrases;
}

function slug(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/, "") || "phrase";
}

function googleSynthesizer(apiKey) {
  return async ({ text, voice }) => {
    const response = await fetch(GOOGLE_TTS_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: voice.languageCode, name: voice.name },
        audioConfig: { audioEncoding: "MP3" }
      }),
      signal: AbortSignal.timeout(15000)
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.audioContent) {
      throw new Error(`Google Text-to-Speech failed (${response.status}): ${body.error?.message ?? "no audio returned"}`);
    }
    return Buffer.from(body.audioContent, "base64");
  };
}

function createAudioCache({ cacheDir, voices, synthesize, monthlyLimit, now = () => new Date() }) {
  const manifestPath = path.join(cacheDir, "manifest.json");
  const usagePath = path.join(cacheDir, "usage.json");
  const inFlight = new Map();
  let manifest = { entries: {} };
  let usage = {};
  let writes = Promise.resolve();

  async function readJson(file, fallback) {
    try {
      return JSON.parse(await fs.readFile(file, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return fallback;
      throw error;
    }
  }

  async function writeFileAtomic(file, data) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temporary, data);
    await fs.rename(temporary, file);
  }

  // Serialize metadata writes so concurrent requests cannot interleave them.
  function persist() {
    writes = writes.then(async () => {
      await writeFileAtomic(manifestPath, JSON.stringify(manifest, null, 2));
      await writeFileAtomic(usagePath, JSON.stringify(usage, null, 2));
    });
    return writes;
  }

  function month() {
    return now().toISOString().slice(0, 7);
  }

  function fileFor(language, text) {
    const voice = voices[language];
    const hash = createHash("sha256")
      .update(JSON.stringify([voice.languageCode, voice.name, "MP3", text])).digest("hex").slice(0, 10);
    return `${language}/${slug(text)}-${hash}.mp3`;
  }

  async function synthesizeAndStore(language, text, file) {
    if (!synthesize) throw new HttpError(503, "Text-to-Speech is not configured and this phrase is not cached.");
    const characters = [...text].length;
    const current = month();
    if ((usage[current] ?? 0) + characters > monthlyLimit) {
      throw new HttpError(429, "The monthly Text-to-Speech character limit has been reached.");
    }
    // Count before calling Google so failed or concurrent calls never exceed the limit.
    usage[current] = (usage[current] ?? 0) + characters;
    await persist();
    let audio;
    try {
      audio = await synthesize({ text, voice: voices[language] });
    } catch (error) {
      throw new HttpError(502, error.message);
    }
    await writeFileAtomic(path.join(cacheDir, file), audio);
    manifest.entries[file] = {
      language, text, voice: voices[language].name, characters, createdAt: now().toISOString()
    };
    await persist();
    return audio;
  }

  return {
    async init() {
      await fs.mkdir(cacheDir, { recursive: true });
      manifest = await readJson(manifestPath, manifest);
      usage = await readJson(usagePath, usage);
    },
    async get(language, text) {
      const file = fileFor(language, text);
      if (manifest.entries[file]) {
        try {
          return { audio: await fs.readFile(path.join(cacheDir, file)), file, cached: true };
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }
      if (!inFlight.has(file)) {
        inFlight.set(file, synthesizeAndStore(language, text, file).finally(() => inFlight.delete(file)));
      }
      return { audio: await inFlight.get(file), file, cached: false };
    },
    async files(language) {
      const files = [];
      for (const [file, entry] of Object.entries(manifest.entries)) {
        if (language && entry.language !== language) continue;
        try {
          files.push({ file, entry, data: await fs.readFile(path.join(cacheDir, file)) });
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }
      return files.sort((a, b) => a.file.localeCompare(b.file));
    },
    usage() {
      const current = month();
      return { month: current, characters: usage[current] ?? 0, limit: monthlyLimit };
    }
  };
}

async function generateAllAudio({ root = __dirname, cacheDir, voices, synthesize, monthlyLimit, now, onProgress = () => {} }) {
  const phrases = loadPhrases(root);
  const cache = createAudioCache({ cacheDir, voices, synthesize, monthlyLimit, now });
  await cache.init();
  const tasks = ["vi", "tl", "en"].flatMap(language =>
    [...phrases[language]].map(text => ({ language, text }))
  );
  const result = { total: tasks.length, generated: 0, cached: 0 };
  for (const [index, task] of tasks.entries()) {
    const item = await cache.get(task.language, task.text);
    result[item.cached ? "cached" : "generated"]++;
    onProgress({ ...result, completed: index + 1, ...task });
  }
  result.usage = cache.usage();
  return result;
}

function dosDateTime(date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = ((Math.max(date.getFullYear(), 1980) - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

// Minimal ZIP writer (stored, uncompressed entries); MP3 data does not benefit from deflate.
function makeZip(entries, date = new Date()) {
  const { time, day } = dosDateTime(date);
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, "utf8");
    const checksum = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, data);
    centrals.push(central, nameBytes);
    offset += local.length + nameBytes.length + data.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

function csvField(value) {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll("\"", "\"\"")}"` : value;
}

async function createServer({
  root = __dirname,
  cacheDir = path.join(root, "audio-cache"),
  voices = DEFAULT_VOICES,
  synthesize = null,
  monthlyLimit = 1000000,
  now
} = {}) {
  const phrases = loadPhrases(root);
  const cache = createAudioCache({ cacheDir, voices, synthesize, monthlyLimit, now });
  await cache.init();

  function send(response, request, status, headers, body) {
    response.writeHead(status, { "x-content-type-options": "nosniff", ...headers });
    response.end(request.method === "HEAD" ? undefined : body);
  }

  function sendJson(response, request, status, value) {
    send(response, request, status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      JSON.stringify(value));
  }

  function requireLanguage(language, allowMissing = false) {
    if (allowMissing && !language) return null;
    if (!Object.hasOwn(voices, language) || !Object.hasOwn(phrases, language)) {
      throw new HttpError(400, `Unsupported language. Use one of: ${Object.keys(voices).join(", ")}.`);
    }
    return language;
  }

  async function handle(request, response) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return send(response, request, 405, { allow: "GET, HEAD" }, "Method not allowed");
    }
    const url = new URL(request.url, "http://localhost");
    if (url.pathname === "/api/tts/status") {
      return sendJson(response, request, 200, {
        enabled: Boolean(synthesize),
        voices: Object.fromEntries(Object.entries(voices).map(([language, voice]) => [language, voice.name])),
        usage: cache.usage()
      });
    }
    if (url.pathname === "/api/tts") {
      const language = requireLanguage(url.searchParams.get("lang"));
      const text = (url.searchParams.get("text") ?? "").normalize("NFC");
      if (!phrases[language].has(text)) throw new HttpError(404, "Only flashcard phrases can be spoken.");
      const { audio, cached } = await cache.get(language, text);
      return send(response, request, 200, {
        "content-type": "audio/mpeg",
        "content-length": audio.length,
        "cache-control": "public, max-age=86400",
        "x-tts-cache": cached ? "hit" : "miss"
      }, audio);
    }
    if (url.pathname === "/api/tts/download") {
      const language = requireLanguage(url.searchParams.get("lang"), true);
      const files = await cache.files(language);
      const rows = [["language", "text", "file", "voice"],
        ...files.map(({ file, entry }) => [entry.language, entry.text, file, entry.voice])];
      const zip = makeZip([
        ...files.map(({ file, data }) => ({ name: file, data })),
        { name: "index.csv", data: Buffer.from(`\uFEFF${rows.map(row => row.map(csvField).join(",")).join("\r\n")}\r\n`) },
        { name: "manifest.json", data: Buffer.from(JSON.stringify(
          Object.fromEntries(files.map(({ file, entry }) => [file, entry])), null, 2)) }
      ]);
      const date = new Date().toISOString().slice(0, 10);
      return send(response, request, 200, {
        "content-type": "application/zip",
        "content-length": zip.length,
        "content-disposition": `attachment; filename="flashcard-audio-${language ?? "all"}-${date}.zip"`,
        "cache-control": "no-store"
      }, zip);
    }
    const staticFile = STATIC_FILES[url.pathname];
    if (!staticFile) throw new HttpError(404, "Not found");
    const body = await fs.readFile(path.join(root, staticFile[0]));
    return send(response, request, 200, { "content-type": staticFile[1], "cache-control": "no-cache" }, body);
  }

  return http.createServer((request, response) => {
    handle(request, response).catch(error => {
      const status = error instanceof HttpError ? error.status : 500;
      if (status === 500) console.error(error);
      else if (status >= 502) console.warn(`TTS ${status}: ${error.message}`);
      if (!response.headersSent) sendJson(response, request, status, { error: status === 500 ? "Internal server error" : error.message });
      else response.destroy();
    });
  });
}

if (require.main === module) {
  const apiKey = process.env.GOOGLE_TTS_API_KEY;
  const voices = Object.fromEntries(Object.entries(DEFAULT_VOICES).map(([language, voice]) => [
    language, { ...voice, name: process.env[`TTS_VOICE_${language.toUpperCase()}`] || voice.name }
  ]));
  const port = Number(process.env.PORT) || 8787;
  const host = process.env.HOST || "127.0.0.1";
  createServer({
    cacheDir: process.env.TTS_CACHE_DIR ? path.resolve(process.env.TTS_CACHE_DIR) : undefined,
    voices,
    synthesize: apiKey ? googleSynthesizer(apiKey) : null,
    monthlyLimit: Number(process.env.TTS_MONTHLY_CHARACTER_LIMIT) || 1000000
  }).then(server => {
    server.listen(port, host, () => {
      console.log(`Flashcards running at http://${host === "0.0.0.0" ? "localhost" : host}:${port}/`);
      if (!apiKey) console.warn("GOOGLE_TTS_API_KEY is not set: only cached audio is available; the app will use device voices.");
    });
  }).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { createServer, generateAllAudio, googleSynthesizer, loadPhrases, makeZip, DEFAULT_VOICES };
