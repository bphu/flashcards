# Little by little

A responsive Vietnamese-English flashcard app with 1,000 distinct words and
phrases across 20 everyday topics. No installation, accounts, API keys, or
internet connection required.

## Use

Open `index.html` in a browser. Click or tap the card to reveal its translation.
Use **Previous** and **Next card** (or the arrow keys) to browse. A focused card
also flips with Space or Enter. Select a topic, change the starting language,
or shuffle the current deck. Browsing wraps around at either end.

Use the **Tiếng Việt / English** button in the header to switch the page's
instructions, controls, topic names, and accessibility labels between English
and Vietnamese. This is separate from the flashcard's starting language and
preserves your current card, selected topic, shuffle order, and flipped side.
The interface starts in English when the page is reloaded.

### Pronunciation

Use **Listen / Nghe** below the card to pronounce the currently visible word or
phrase, or **Stop audio / Dừng phát** to stop playback. Flipping the card,
browsing, changing topics, or shuffling stops playback. Changing the interface
language does not change the spoken language.

Audio uses the browser's Web Speech API and voices available on the device.
Vietnamese uses an available Vietnamese voice, **not a guaranteed Southern
Vietnamese accent**. English uses an available English voice. The app never
substitutes another language if a matching voice is missing: the button is
disabled and explains how to enable a voice or try another browser. Voice
availability varies across browsers and devices and may require a language
download. Some device voices use an online speech service, so audio may need
internet access and may be processed by that service. No API key is required.

To use it on a phone, host these files on any static website host and open its
URL on the phone. For a local network preview, serve this folder using your
preferred static web server; your phone must be on the same network and your
firewall must allow access.

## Vocabulary

`vocabulary.js` contains an array of topics. Each topic has a `cards` array of
`[Vietnamese, English]` pairs. Vietnamese includes tone marks. Translations are
concise learning glosses, not exhaustive dictionary definitions. Pronouns,
politeness, and some vocabulary vary by context and region.

The deck is authored for this app and is not a frequency-ranked list.
Settings and card position reset when the page is reloaded.

## Validate

With Node.js installed, run:

```shell
node --test
```

Tests check the exact deck size, complete pairs, unique Vietnamese entries,
topic sizes, and pronunciation controls using a simulated browser speech API.
There is no build step or runtime dependency.
