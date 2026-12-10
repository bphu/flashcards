# Little by little

A responsive flashcard app for learning **Vietnamese** or **Tagalog** with
English. Each language has 1,050 distinct words and phrases across the same 21
everyday topics, including a collection of common verbs. No installation,
accounts, API keys, or internet connection required.

## Use

Open `index.html` in a browser. Choose a study language from the **Language**
dropdown (Tiếng Việt or Tagalog). Click or tap the card to reveal its
translation. Use **Previous** and **Next card** (or the arrow keys) to browse.
A focused card also flips with Space or Enter. Select a topic, change the
starting language, or shuffle the current deck. Browsing wraps around at either
end. Switching study languages keeps the selected topic and returns to the
first card.

Turn on **Random entry** below **Next card** to pick a different random card
from the current topic or deck with Next or the right arrow. Previous still
moves back one position. Turn it off to resume sequential browsing.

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
browser speech API. There is no build step or runtime dependency.
