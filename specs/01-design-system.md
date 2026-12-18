# TextPulse — Design System (Direction A locked)

Direction A "Paper & Ink Editorial" was selected by Ayan in chat on 2026-12-18
(listed in specs/01-design-lock.json: light mode, soft 12px corners, English,
static engine, PWA on). Source research: specs/01-niche-research.md and the
wordcounter.net dossier in specs/00-competitor-xray.json.

## Tokens (defined in src/styles/global.css as CSS custom properties)

- --bg: #FAF7F0 (warm paper)
- --surface: #FFFFFF (editor card, panels)
- --ink: #1C1917 (main text, 16.35:1 on --bg)
- --muted: #57534E (secondary text, 7.13:1 on --bg)
- --accent: #9A3412 (ember; white text on it is 7.31:1)
- --accent-ink: #FFFFFF
- --border: #E7DDD0
- --radius: 12px (soft corners from the locked toggles)

All token pairs pass WCAG AA per the niche research audit. Vault components
would inherit these variables; specs check found vault/index.json empty
(0 components), so the tool UI is built directly against these tokens.

## Typography

- Display/headlines: "Source Serif 4" (@fontsource/source-serif-4, 600/700) —
  bookish serif for the counter headline and section headings.
- Body/UI: "Libre Franklin" (@fontsource/libre-franklin, 400/600/700/800).
- Numbers: font-variant-numeric: tabular-nums on every statistic so live
  counts never reflow (CLS budget < 0.05).
- Fonts are self-hosted via Fontsource: local-first means zero outbound
  requests, so no Google Fonts CDN anywhere in the built site.

## Layout & mobile ergonomics

- Max content width 72rem; single-column flow on phones.
- Header <= 80px: logo mark + "TextPulse" wordmark left, three tool links
  right; the real value (headline, textarea, live stats) sits above the fold
  at 375px with no scrolling needed to start typing.
- Zero-click start: the textarea is focused-ready first paint; no sign-in,
  no ads, no upsell banners (three deliberate beats over wordcounter.net).
- Every button and input is >= 44px tall; stats form a 2-column grid on
  phones and 4-column on wider screens; inputs use Flexbox groups only
  (no absolutely-positioned symbols over fields).
- Bespoke interactive visual: a "sentence flow" strip under the stats that
  draws one bar per sentence, coloured by length band (1 word · 2-6 ·
  7-15 · 16-25 · 26-39 · 40+), computed live from the draft. It updates
  with typing and replaces the competitor's buried "Flow Score" panel with
  something visible at rest without scrolling.

## Tool behaviour contract

- 100% local-first: analysis, case conversion and slugging run in the
  browser; drafts autosave to localStorage on the user's own device only;
  no analytics, cookies set by us, ads, or outbound calls.
- Pure logic in src/lib/textpulse.ts with unit tests in
  src/lib/textpulse.test.ts; every public function clamps hostile input
  (empty, emoji, huge strings, NaN/Infinity numbers) instead of breaking.
- Reading time defaults to 200 wpm (reading) and 130 wpm (speaking), both
  adjustable with clamped numeric inputs.
- Copy buttons confirm in place ("Copied"), downloads use Blob URLs that
  are revoked immediately after the save, transforms keep an Undo.

## Brand kit

specs/01-brand-config.json drives brand-forge.mjs: ember favicon with a
pulse polyline mark, PWA icons/manifest, 1200x630 og-image.png plus
per-tool og cards for /case-converter and /slug-generator.
