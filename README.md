<a id="readme-top"></a>

<div align="center">
  <a href="https://sekheeten.github.io/choinom/">
    <img src="./public/logo.png" alt="Choinom logo" width="120" height="120">
  </a>

  <h3 align="center">Чойном</h3>

  <p align="center">
    Бичвэрийг яриа болгон хөрвүүлэгч: Mongolian text to speech in the browser.
    <br />
    Type, listen line by line, download WAV. No server, no sign-up.
    <br />
    <br />
    <a href="https://sekheeten.github.io/choinom/"><strong>Open Choinom »</strong></a>
    <br />
    <br />
    <a href="https://github.com/btseee/espeak-ng/tree/mongolian">Voice</a>
    &middot;
    <a href="https://github.com/btseee/espeak-ng/issues/new">Report a word said wrong</a>
    &middot;
    <a href="https://github.com/sekheeten/choinom/issues">Report a site problem</a>
  </p>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li><a href="#about">About</a></li>
    <li><a href="#features">Features</a></li>
    <li><a href="#getting-started">Getting started</a></li>
    <li><a href="#project-layout">Project layout</a></li>
    <li><a href="#development">Development</a></li>
    <li><a href="#deploy">Deploy</a></li>
    <li><a href="#license">License</a></li>
  </ol>
</details>

## About

Choinom reads Mongolian (Khalkha, Cyrillic script) text aloud. The voice is the `mn` voice of [eSpeak NG](https://github.com/btseee/espeak-ng/tree/mongolian), compiled to WebAssembly. It runs in a Web Worker in the visitor's browser, so the text never leaves their device and the site needs no server: it is a static page on GitHub Pages.

The site is made for people who are not developers. It shows no phonetic symbols and no settings beyond voice, speed and pitch.

The project is named after Renchinii Choinom, a Mongolian poet ([Ryenchinii Choinom on Wikipedia](https://en.wikipedia.org/wiki/Ryenchinii_Choinom)).

## Features

- A text editor with line numbers. Each line has its own listen and download buttons.
- **Бүгдийг сонсох** (Listen to all) reads the lines in order and highlights the word being read.
- **Бүгдийг татах** (Download all) saves the whole text as one WAV file.
- A sound wave of the line being heard.
- Male or female voice, speed and pitch.
- English words inside Mongolian text are read in English, for example "Hello" or "COVID".
- A link that opens a prefilled GitHub issue on the voice repository when a word sounds wrong.
- Mongolian interface, with English one tap away.

## Getting started

### Requirements

- Node 26
- Docker, or [emsdk](https://emscripten.org) 7.0.5 with CMake and a C compiler

### Install

```bash
git clone https://github.com/sekheeten/choinom.git
cd choinom
npm ci
```

### Build the voice

The voice is built from the `btseee/espeak-ng` commit in `voice/ESPEAK_COMMIT` into `src/engine/wasm/` (git-ignored).

With Docker, the same image CI uses:

```bash
docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -e EM_CACHE=/src/.voice-build/emcache \
  -v "$PWD":/src -w /src emscripten/emsdk:7.0.5 bash voice/build.sh
```

With emsdk installed and activated: `npm run voice`.

### Run

```bash
npm run dev
```

## Project layout

```
voice/            builds eSpeak NG to WebAssembly (build.sh, glue.c, ESPEAK_COMMIT)
src/engine/       the Web Worker, WAV encoding, word timings, sound wave peaks
src/speech/       playback (usePlayer), lines, highlighting, settings, file names
src/components/   the editor, sound wave, buttons, voice settings, header, footer
src/i18n/         all Mongolian and English interface text (strings.ts)
src/report/       the prefilled GitHub issue link
e2e/              browser tests (Playwright)
public/logo.png   the logo, also the favicon
```

## Development

```bash
npm test             # unit tests
npm run test:voice   # tests against the real voice (build the voice first)
npm run e2e          # browser tests; first run: npx playwright install chromium
npm run build        # production build into dist/
```

`voice/ESPEAK_COMMIT` holds the voice commit the site was last built with; the Deploy workflow updates it. To build another commit locally, put it there and rebuild the voice.

## Deploy

The site deploys by itself when the voice changes. A push to the `mongolian` branch of `btseee/espeak-ng` runs that repository's `choinom.yml` workflow, which sends a `voice-updated` event here (it needs the `CHOINOM_TOKEN` secret: a fine-grained token for `sekheeten/choinom` with Contents read and write). The **Deploy** workflow then builds the newest voice, runs the tests, publishes to GitHub Pages and records the commit in `voice/ESPEAK_COMMIT`. If the tests fail, nothing is published.

To deploy a change to this site, run it by hand: GitHub → Actions → **Deploy** → **Run workflow**. A manual run also picks up the newest voice.

## License

GPL-3.0-or-later, the same as eSpeak NG. See [LICENSE](LICENSE).

<p align="right">(<a href="#readme-top">back to top</a>)</p>
