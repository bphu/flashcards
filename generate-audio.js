"use strict";

const path = require("node:path");
const { DEFAULT_VOICES, generateAllAudio, googleSynthesizer } = require("./server.js");

const apiKey = process.env.GOOGLE_TTS_API_KEY;
const voices = Object.fromEntries(Object.entries(DEFAULT_VOICES).map(([language, voice]) => [
  language, { ...voice, name: process.env[`TTS_VOICE_${language.toUpperCase()}`] || voice.name }
]));
const cacheDir = process.env.TTS_CACHE_DIR ? path.resolve(process.env.TTS_CACHE_DIR) : path.join(__dirname, "audio-cache");

if (!apiKey) {
  console.error("Set GOOGLE_TTS_API_KEY in .env to generate flashcard audio.");
  process.exitCode = 1;
} else {
  generateAllAudio({
    cacheDir,
    voices,
    synthesize: googleSynthesizer(apiKey),
    monthlyLimit: Number(process.env.TTS_MONTHLY_CHARACTER_LIMIT) || 1000000,
    onProgress: ({ completed, total, generated, cached }) => {
      if (completed % 25 === 0 || completed === total) {
        process.stdout.write(`\rGenerating flashcard audio: ${completed}/${total} (${generated} new, ${cached} cached)`);
      }
    }
  }).then(({ total, generated, cached, usage }) => {
    console.log(`\nDone. ${total} clips: ${generated} generated, ${cached} already cached.`);
    console.log(`Google TTS character usage for ${usage.month}: ${usage.characters}/${usage.limit}.`);
    console.log("Download the audio with: http://localhost:8787/api/tts/download");
  }).catch(error => {
    console.error(`\nAudio generation stopped: ${error.message}`);
    process.exitCode = 1;
  });
}
