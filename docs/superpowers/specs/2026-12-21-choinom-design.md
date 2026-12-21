# Choinom: design

A web page where anyone can type Mongolian and hear it read aloud by the Khalkha
Mongolian (`mn`) voice from the `mongolian` branch of
[btseee/espeak-ng](https://github.com/btseee/espeak-ng/tree/mongolian), then save the audio.
Named after the poet R. Choinom.

## Intent

Show ordinary Mongolian speakers what the `mn` voice sounds like today. The visitor is not a
developer: they type, listen, download. Nothing on the page should need technical knowledge.

## Goals

- Type or paste Mongolian Cyrillic, press one button, hear it.
- Download what they heard as a WAV file.
- Choose male or female voice, and adjust speed and pitch with plain sliders.
- Follow along: the word being spoken is highlighted during playback.
- Report a mispronunciation via a pre-filled GitHub issue (works only for visitors with a
  GitHub account; that limit is accepted).
- Link to both GitHub repos: `sekheeten/choinom` (this site) and `btseee/espeak-ng` (the voice).
- All speech is generated in the visitor's browser. No backend, no text leaves the device.

## Non-goals

- Other languages or voices besides `mn`. No language picker.
- IPA, phoneme, spectrogram or any other technical display.
- Voice variants beyond the two below; numeric values on sliders.
- Accounts, history, saving texts, sharing links.
- The traditional Mongolian script (the voice reads Cyrillic only).

## Anti-goals (failure even if it works)

- The page looks or reads like a developer tool.
- A visitor has to scroll, open a menu, or read instructions before they can hear something.
- Text is sent to any server.

## Constraints

- **Hosting:** GitHub Pages for `sekheeten/choinom` → `https://sekheeten.github.io/choinom/`
  (Vite `base: '/choinom/'`). Repo is empty, public, already the local `origin`. Pages source is
  set to "GitHub Actions" (done by the owner).
- **Stack (user's choice):** React + TypeScript, latest stable versions, Vite, shadcn/ui
  (Radix + Tailwind) for controls, restyled to this design.
- **Voice engine:** must be compiled from the fork's C source. The `mn` voice depends on fork-only
  C changes (`hfnoise`/`pulse` voice attributes in `wavegen.c`/`voices.c`, `length_mods_mn` in
  `setlengths.c`, `tr_languages.c`), so no published espeak-ng JS/WASM package will work.
- **License:** espeak-ng is GPL-3.0 and the site ships it compiled, so this repo is GPL-3.0, and
  the footer links to the exact source commit.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | GitHub Actions builds the WASM from the fork at a pinned commit on every deploy, then builds and deploys the site. | No binaries in git; updating the voice = bumping one commit hash. Slower CI (~10 min first run, cache after); needs a working modern Emscripten build. |
| B | Build WASM locally once, commit it to `public/`. | Fast simple CI, but ~2 MB binaries in git and manual rebuilds that get forgotten while the voice is still being tuned. |
| C | Fork's own CI publishes WASM as a release; site downloads it. | Clean separation, but requires changing the espeak-ng fork. |

User picked A: the voice is still being tuned, so the demo should follow the fork with a
one-line change.

## How it works (decided)

1. **CI (one workflow, run by hand only via `workflow_dispatch`, so nothing goes live until the
   owner starts it, e.g. after the Mongolian text is proofread):**
   1. Check out this repo, and `btseee/espeak-ng` at the commit pinned in one place
      (currently `ea8a1eaa9ac37b38829fa74df194e917531e254c`).
   2. Native build of espeak-ng to compile voice data (`phondata`, `phonindex`, `phontab`,
      `intonations`, `mn_dict`).
   3. Emscripten build of `libespeak-ng` plus a small C glue file of our own, exported as an
      ES module. Package only what `mn` needs: the compiled phoneme data, `mn_dict`,
      `lang/xgn/mn`, and the `voices/!v/f3` variant. Target ≤ ~2 MB total.
   4. `vite build`, deploy `dist/` with the official Pages actions.
   5. Cache the emsdk and the WASM output keyed by the pinned commit.
2. **In the browser:** the WASM runs in a Web Worker so the page never freezes. It uses
   espeak-ng's synchronous mode with a synth callback that collects 16-bit samples and
   word events (character position + audio position). Output is a 22 050 Hz mono WAV `Blob`.
   The same Blob feeds a hidden `<audio>` element for playback and the download link, so the
   visitor downloads exactly what they heard.
3. **Voice mapping:** Male → `mn`; Female → `mn+f3`.
4. **Settings map to espeak:** speed slider → rate (espeak range 80–450, default 175);
   pitch slider → pitch (0–99, default 50). Sliders show only end labels, no numbers.
5. **Highlighting:** during playback the text box is swapped for a read-only view of the same
   text split into word spans; the current word (from the word events and
   `audio.currentTime`) is shown in the accent colour. After playback or Stop, the editable box
   returns with the text unchanged.
6. **Report link:** opens `https://github.com/btseee/espeak-ng/issues/new` with a title like
   `mn: "<first words>"` and a body containing the full text, voice, speed, pitch, the
   espeak-ng commit, and a note asking them to describe which word sounded wrong (and that they
   can drag in the downloaded WAV). Respect GitHub's URL length limit by truncating the text.

## The page

```
 Чойном                                    GitHub ↗          МН · EN
 Монгол бичвэрийг чангаар уншина.

   Сайн байна уу? Би монгол
   хэлээр ярьж байна.                 ← large editable text, already filled in

   [ ▶  Сонсох ]     [ ⤓  Татаж авах ]

   Хоолой   ( Эрэгтэй )  Эмэгтэй
   Хурд     удаан ━━━━●━━━━ хурдан
   Дуу      нам   ━━━━●━━━━ өндөр

   Буруу дуудсан үг байна уу? GitHub дээр бичээрэй ↗

 ─────────────────────────────────────────────────────────────────
 Дуу таны төхөөрөмж дээр үүснэ. Бичвэр хаашаа ч илгээгдэхгүй.
 Хоолой: btseee/espeak-ng (mongolian) @ ea8a1ea · Сайт: sekheeten/choinom · GPL-3.0
```

- **One screen, one main action.** The text and the Listen button are visible without scrolling
  on a 375 px phone. The text box is pre-filled so a first-time visitor can press Listen
  immediately.
- **Look:** the typed text is the centre of the page at large size (≈28–40 px, responsive).
  White background, near-black text. One accent colour, used only for the word being spoken
  and the primary button. Words not yet spoken during playback are grey (≥4.5:1 contrast).
- **Type:** Charis SIL for the large text (full Cyrillic incl. ө ү); a Cyrillic-capable sans for
  the controls. Self-hosted fonts, no Google Fonts request.
- **Buttons:** Listen becomes Stop while playing; shows "Бэлдэж байна…" with a spinner
  between press and sound. Download is enabled only when the audio matches the current text
  and settings, i.e. after Listen; changing text or settings disables it again until the next
  Listen. This keeps "you download exactly what you heard" true. *(Builder's call.)*
- **Accessibility:** visible labels, keyboard operable, visible focus ring, 44 px targets,
  `prefers-reduced-motion` respected, `lang="mn"` on the page and text (`lang="en"` in English
  mode).
- **Language toggle:** Mongolian by default, English optional, remembered in `localStorage`.
  Only interface text changes; the voice always reads Mongolian.

## Interface text

Plain words, short sentences. All interface text lives in one file so a native speaker can
proofread and edit it before the owner runs the first deploy.

| Where | Монгол | English |
|---|---|---|
| Subtitle | Монгол бичвэрийг чангаар уншина. | Reads Mongolian text out loud. |
| Text label | Бичвэр | Text |
| Default text | Сайн байна уу? Би монгол хэлээр ярьж байна. | (same, it's what gets read) |
| Play | Сонсох | Listen |
| Generating | Бэлдэж байна… | Getting ready… |
| Stop | Зогсоох | Stop |
| Download | Татаж авах | Download |
| Voice | Хоолой: Эрэгтэй / Эмэгтэй | Voice: Male / Female |
| Speed | Хурд: удаан … хурдан | Speed: slow … fast |
| Pitch | Дуу: нам … өндөр | Pitch: low … high |
| Empty text | Эхлээд юм бичээрэй. | Type something first. |
| Engine loading | Хоолойг ачаалж байна… | Loading the voice… |
| Engine failed | Хоолой ачаалагдсангүй. Хуудсаа дахин ачаална уу. | The voice didn't load. Please reload the page. |
| Report | Буруу дуудсан үг байна уу? GitHub дээр бичээрэй | Heard a word said wrong? Tell us on GitHub |
| Privacy | Дуу таны төхөөрөмж дээр үүснэ. Бичвэр хаашаа ч илгээгдэхгүй. | The audio is made on your device. Your text isn't sent anywhere. |

## Left to the builder

- Exact Emscripten flags and glue code; whether to reuse anything from the fork's 2017
  `emscripten/` folder.
- Worker ↔ page message protocol; React state shape.
- Accent colour (one saturated colour with ≥4.5:1 contrast on white) and the controls' sans font.
- Text length cap (to keep memory and generation time reasonable).
- WAV file name (from the first words of the text, safe characters).
- Tests: unit tests for WAV encoding, issue-URL building and word-highlight timing; one browser
  smoke test that the built page speaks the default text.
