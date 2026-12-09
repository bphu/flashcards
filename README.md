# Little by little

A responsive flashcard app for learning **Vietnamese** or **Tagalog** with
English. Each language has 1,000 distinct words and phrases across the same 20
everyday topics. No installation, accounts, API keys, or internet connection
required.

## Use

Open `index.html` in a browser. Choose a study language from the **Language**
dropdown (Tiếng Việt or Tagalog). Click or tap the card to reveal its
translation. Use **Previous** and **Next card** (or the arrow keys) to browse.
A focused card also flips with Space or Enter. Select a topic, change the
starting language, or shuffle the current deck. Browsing wraps around at either
end. Switching study languages keeps the selected topic and returns to the
first card.

The header button switches the page's instructions, controls, topic names, and
accessibility labels between English and the chosen study language
(**Tiếng Việt / English** or **Tagalog / English**). If the page is showing
Vietnamese and you switch to Tagalog, the page switches to Tagalog too. The page
toggle preserves your current card, selected topic, shuffle order, and flipped
side. The interface starts in English when the page is reloaded.

### Pronunciation

Use **Listen** below the card to pronounce the currently visible word or phrase,
or **Stop audio** to stop playback. Flipping the card, browsing, changing
topics or study languages, or shuffling stops playback. Changing the interface
language does not change the spoken language.

Audio uses the browser's Web Speech API and voices available on the device.
Vietnamese uses an available Vietnamese voice, **not a guaranteed Southern
Vietnamese accent**. Tagalog uses an available Filipino (`fil-PH`) or Tagalog
voice; these are less common on desktop systems, but they are often available
through Google speech services on Android. English uses an available English
voice. The app never substitutes another language if a matching voice is
missing: the button is disabled and explains how to enable a voice or try
another browser. Voice availability varies across browsers and devices and may
require a language download. Some device voices use an online speech service,
so audio may need internet access and may be processed by that service. No API
key is required.

### Google Cloud voices (optional backend)

`server.js` is a small Node.js server (no dependencies) that serves the app and
adds Google Cloud Text-to-Speech. When the app is opened through this server
and an API key is configured, **Listen** plays Google Cloud voices instead of
device voices. The defaults are WaveNet voices: `vi-VN-Wavenet-A`,
`fil-PH-Wavenet-A`, and `en-US-Wavenet-F`. Google's Vietnamese voices are not
guaranteed to have a Southern accent.

Setup:

1. In the [Google Cloud console](https://console.cloud.google.com/), create a
   project, enable billing (required even for the free tier), and enable the
   **Cloud Text-to-Speech API**.
2. Create an API key under **APIs & Services → Credentials** and restrict it
   to the Cloud Text-to-Speech API. Optionally create a budget alert under
   **Billing → Budgets & alerts**.
3. Copy `.env.example` to `.env` and set `GOOGLE_TTS_API_KEY`. `.env` is
   ignored by Git; never commit your key.
4. Run `npm run generate-audio` (Node.js 22.2 or later) to generate every
   distinct phrase in the decks. This is currently 3,411 clips and about
   30,500 characters, including the English translations. The command reports
   progress and resumes from the cache if interrupted. After it completes, run
   `npm start` and open <http://localhost:8787/>. To use it from a phone on the
   same network, set `HOST=0.0.0.0`.

Each phrase is synthesized at most once per voice. The MP3 is saved under
`audio-cache/` (language folder, readable file name) and recorded in
`audio-cache/manifest.json`, so later plays, including after a restart, are
served from disk. The server only synthesizes text that appears on a flashcard.
It also stops at a monthly character limit (`TTS_MONTHLY_CHARACTER_LIMIT`,
default 1,000,000; tracked in `audio-cache/usage.json`). Google's free tier is
currently 4 million characters per month for Standard and WaveNet voices
combined (1 million for Neural2 and Chirp 3: HD), and all cards in both decks
total well under 100,000 characters. The limit only counts this server's
requests, so lower it if the same Google Cloud billing account uses
Text-to-Speech elsewhere. Voices can be changed with `TTS_VOICE_VI`,
`TTS_VOICE_TL`, and `TTS_VOICE_EN`; changing a voice creates new files rather
than reusing old audio.

Run `npm run generate-audio` again whenever you add or change vocabulary. It
only generates missing files for the configured voices; cached files are
reused. If Google rejects a request or the monthly limit is reached, the
command stops with an error and can be rerun after fixing the issue or after
the monthly allowance resets.

Download saved audio as a ZIP file (MP3s, `index.csv`, and `manifest.json`):

- All languages: <http://localhost:8787/api/tts/download>
- One language: `/api/tts/download?lang=vi` (or `tl`, `en`)

Other endpoints: `/api/tts/status` (configuration and this month's usage) and
`/api/tts?lang=vi&text=Xin%20ch%C3%A0o` (MP3 for one card). Without an API key,
the server still serves the app, which then uses device voices. If the server
is exposed beyond your own network, add authentication or a reverse proxy, as
anyone who can reach it can download the saved audio.

To use it on a phone, host these files on any static website host and open its
URL on the phone. For a local network preview, serve this folder using your
preferred static web server; your phone must be on the same network and your
firewall must allow access.

## Vocabulary

`vocabulary.js` (Vietnamese) and `vocabulary-tl.js` (Tagalog) each register a
deck in `FLASHCARD_DECKS`. A deck is an array of topics. Each topic has a
`cards` array of `[study language, English]` pairs. Both decks use the same
English topic names in the same order. Vietnamese includes tone marks.
Translations are concise learning glosses, not exhaustive dictionary
definitions. Pronouns, politeness, loanwords, and some vocabulary vary by
context and region.

The decks are authored for this app and are not frequency-ranked lists.
Settings and card position reset when the page is reloaded.

## Validate

With Node.js installed, run:

```shell
node --test
```

Tests check each deck's exact size, complete pairs, unique entries, matching
topics, study-language switching, and pronunciation controls using a simulated
browser speech API. Server tests use a fake synthesizer (no Google calls) to
check caching, phrase validation, the monthly limit, and ZIP downloads. There
is no build step or runtime dependency.
