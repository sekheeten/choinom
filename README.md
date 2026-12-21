# Чойном

Type Mongolian (English words inside work too), hear it read aloud line by line, download any line or all of it. The voice is the Khalkha Mongolian
(`mn`) voice of [eSpeak NG](https://github.com/btseee/espeak-ng/tree/mongolian), compiled to
WebAssembly and run in your browser. No server: your text stays on your device.

Live: https://sekheeten.github.io/choinom/

## Run locally

You need Node 26, CMake, a C compiler and either [emsdk](https://emscripten.org) 7.0.5 or Docker.

```bash
npm install
npm run voice          # builds the voice into src/engine/wasm/
# or, with Docker instead of emsdk:
# docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -e EM_CACHE=/src/.voice-build/emcache \
#   -v "$PWD":/src -w /src emscripten/emsdk:7.0.5 bash voice/build.sh
npm run dev
```

Tests: `npm test` (unit), `npm run test:voice` (real voice, needs `npm run voice`),
`npm run e2e` (browser; first run `npx playwright install chromium`).

## Update the voice

Put the new `btseee/espeak-ng` commit in `voice/ESPEAK_COMMIT`.

## Deploy

GitHub → Actions → **Deploy** → **Run workflow**. Deploys only run by hand.

## Interface text

All Mongolian and English text is in `src/i18n/strings.ts`.

## License

GPL-3.0-or-later, the same as eSpeak NG.
