# TextPulse — Niche Research & SEO Strategy

- Project: TextPulse (`tool-website`, local-first, static engine, PWA, languages `["en"]`)
- Evidence base: `specs/00-competitor-xray.json` (wordcounter.net dossier, 2026-12-18) and `specs/00-project-manifest.json`
- Routes in scope (manifest): `/`, `/case-converter`, `/slug-generator`, `/about`, `/contact`, `/privacy`, `/terms`
- Tools in scope: live word/character/reading-time analyzer (homepage), case converter, URL slug generator, one-tap copy on every tool

## 1. Audience psychology

TextPulse users arrive mid-task, usually on a phone, with text already written somewhere else.
They do not want to learn a product. They want an answer — "how many words is this?" — in under
three seconds, then they leave. Every design and copy decision must protect that speed.

### Segments and jobs-to-be-done (JTBD)

| Segment | Job-to-be-done (in their words) | Moment of need | What makes them trust a tool instantly | What makes them bounce |
|---|---|---|---|---|
| Writers & bloggers (novelists, freelance writers, newsletter authors) | "Am I on target for today's 800 words, and how long is this piece to read?" | Drafting on a phone or tablet; hitting a word-count goal set by an editor | Live count visible without scrolling; reading time on screen, not inside a collapsed panel; draft survives an accidental reload | A counter buried under toolbars; undo/clear that destroys the draft; sign-in wall before counting |
| Students | "Is my essay inside the 1,500-word limit, and will the marker clock it as 6 pages?" | Night before a deadline; pasting an essay between apps | Characters shown with and without spaces; sentence and paragraph counts; works offline in a dorm with bad Wi-Fi | Tiny tap targets; ads covering the textarea; a form that needs an account |
| SEO & content marketers | "Turn this headline into a clean URL, and check the article length before I publish." | In a CMS or notes app, copying a headline across | Slug generator next to the counter (no second site, no second tab); copy button that confirms itself ("Copied") | Having to use three separate tools; slugs with double hyphens, trailing hyphens, or un-stripped accents |
| Developers | "Fix this heading case, slug this post title, count words in this README — fast." | Between editor windows; on mobile during a commute | Keyboard-friendly, mono-feel numeric readout; predictable case rules (Sentence, Title, UPPER, lower, camel, snake, kebab where sensible); zero uploads of unpublished text | Server round-trip delay; case options buried in a toolbar menu; surprise text mangling (select-all replace with no undo) |

Cross-segment psychology, in order of weight:

1. **Privacy is the first trust filter, not a footnote.** Writers pasting unpublished drafts,
   students pasting coursework, and developers pasting unreleased copy all ask the same silent
   question: "Where does my text go?" TextPulse must answer it before the first keystroke,
   in plain words beside the textarea: "Your text stays in this browser tab. Nothing is uploaded."
2. **Speed is credibility.** A counter that lags, jumps (layout shift), or needs a button press
   feels broken. Counts must update as the user types, with stable, tabular numerals that do
   not reflow the layout.
3. **Control over irreversible actions.** Clear, paste-over, and case conversion can destroy work.
   Every destructive or transforming action needs an obvious Undo, and the draft must autosave
   locally so a closed tab is not a lost essay.
4. **Respect for the phone.** Most visits will be 375px wide, one-handed, possibly on a train.
   If the counter, Paste, Copy, and Clear are not thumb-reachable in the first screen, the tool
   has failed regardless of feature count.

## 2. Competitor UX flaws we beat (X-Ray evidence: wordcounter.net)

All figures below come from `specs/00-competitor-xray.json`; raw HTML was 133,813 bytes,
14 script tags, and the headless scan timed out at 20,000ms waiting for `domcontentloaded`
(ad-heavy page; 5s+ TTFB observed). TextPulse treats each flaw as a numbered target:

1. **The H1 gives no value.** Competitor H1 is literally "0 words 0 characters" — a status readout
   dressed as a headline, with no statement of what the page does. **Beat it:** static, crawlable
   H1 stating the job ("Count words as you type."), with live numbers in a separate, labelled
   stats region that never masquerades as the heading.
2. **Reading time is hidden.** Reading/speaking time sits inside a collapsed "Details" list
   (unique words, syllables, longest sentence, pages, lines all compete for attention).
   **Beat it:** reading time is a first-class stat beside Words and Characters, visible at rest.
3. **Case conversion is buried.** Sentence/Title/UPPER/lower live inside a dense
   "GO BASIC / OPTIONS" toolbar with tiny targets. **Beat it:** `/case-converter` gives each case
   its own full-width, >=44px button; homepage surface links to it in one tap.
4. **There is no slug generator at all.** A writer finishing a post must leave for a second tool.
   **Beat it:** first-class `/slug-generator` with copy button and visible slug rules.
5. **Ads and upsells sit on top of the work.** Google AdSense plus Grammarly prompts and sign-in
   chrome surround the editor. **Beat it:** zero ads, zero upsell banners, zero sign-in. The
   textarea is the first thing on the page.
6. **It looks and loads like legacy Bootstrap.** System-era stack, `#428BCA` blue, pale-blue
   panels (`#D9EDF7`), no bespoke type. **Beat it:** bespoke editorial identity (see Direction A),
   self-hosted fonts, flat solid colours, no decorative filler.
7. **No privacy promise, and it feels server-bound.** Session cookies and CSRF tokens imply text
   leaves the device; nothing on the page says otherwise. **Beat it:** local-first is the headline
   promise, backed by a plain-language Privacy page and a zero-outbound-requests tool architecture.
8. **No structured data.** The dossier records `"schemas": []`. **Beat it:** valid JSON-LD on every
   route (Section 4 below) for rich-result eligibility and clear machine understanding.
9. **Slow and heavy.** 133KB of HTML before ads and scripts, and a headless timeout on load.
   **Beat it:** static generation, small on-demand island JS, and the performance budget in Section 5.

Deliberate non-goals (features the competitor has that TextPulse will not copy into the hero):
keyword-density top-10 panels, "Flow Score" sentence highlighting, goal/activity widgets,
thesaurus/Grammarly prompts, sign-in accounts. They push the actual job — counting — down the
page. If density-style detail is ever added, it belongs below the fold, never above the textarea.

## 3. SEO keyword cluster and URL map

### Keyword cluster (no volume figures claimed — validate in Search Console after launch)

Primary cluster targets the exact phrases users type (intent: "do this conversion/count now"):

| Cluster | Primary keyword | Supporting terms | Route | Search intent |
|---|---|---|---|---|
| Word count | `word counter` | word counter online, count words online, word count checker | `/` | Transactional tool: paste/type and get a count instantly. Zero-click start; tool above the fold. |
| Character count | `character counter` | count characters online, character count with spaces | `/` (same tool, distinct stat + FAQ) | Same as above; served by the homepage tool, not a duplicate page. |
| Reading time | `reading time calculator` | how long to read 1000 words, reading time word count | `/` (stat + guide section) | Informational within a tool page: answer with the live estimate plus the words-per-minute assumption stated on-page. |
| Case converter | `case converter` | convert case online, uppercase to lowercase converter, title case converter, sentence case converter | `/case-converter` | Transactional tool: transform pasted text and copy the result. |
| Slug generator | `slug generator` | url slug generator, text to slug converter, create slug online | `/slug-generator` | Transactional tool: title in, clean URL slug out, one-tap copy. |
| Long-tail questions | `how many words in a double spaced page` (and siblings below) | words per page, how long to read 500 words, what counts as a word | Guide/FAQ sections on `/`, `/case-converter`, `/slug-generator` | Informational: answered in visible FAQ/guide copy directly under each tool, wired to FAQPage schema. |

Long-tail FAQ questions to include (each answer visible on-page, no accordion-hidden answers
for content the schema claims):

- How many words are on a double-spaced page? (around 250; single-spaced around 500 — state the
  assumption with the answer)
- How long does it take to read 1,000 words? (about 4–5 minutes at a typical adult pace; TextPulse
  uses 200 wpm for reading and shows that assumption next to the estimate)
- Does my text get uploaded anywhere? (No — counting happens in the browser tab.)
- What counts as one word? (builder must publish the exact rule used: see counting rules below)
- What is the difference between characters with spaces and without spaces?
- Should URL slugs use hyphens or underscores? (hyphens — answered on `/slug-generator`)
- Will a slug generator remove accents and special characters? (`/slug-generator` — yes, rules listed)

### URL map

| URL | Page job | Title pattern | H1 (static text, never the live count) |
|---|---|---|---|
| `/` | Word, character, sentence, paragraph and reading-time counter with live workspace | `Word Counter — Words, Characters & Reading Time \| TextPulse` | "Count words as you type." |
| `/case-converter` | Sentence / Title / UPPER / lower (plus camel, snake, kebab, CONSTANT if builder tests pass) | `Case Converter — Title, Sentence, UPPER & lower \| TextPulse` | "Convert case in one tap." |
| `/slug-generator` | Title-to-slug with visible rules and copy button | `URL Slug Generator — Turn Titles Into Clean Slugs \| TextPulse` | "Turn a title into a clean URL slug." |
| `/#how-textpulse-counts` | Guide section under the homepage tool: counting rules, reading-time assumptions, words-per-page table | (same page) | Section heading only |
| `/#faq`, `/case-converter#faq`, `/slug-generator#faq` | FAQ sections under each tool; schema mirrors visible text only | (same pages) | Section heading only |
| `/about` | Founder page: Ayan, Founder & Developer, photo, contact email | `About \| TextPulse` | "Built by Ayan." |
| `/contact` | Contact with working mailto + copy-email button | `Contact \| TextPulse` | "Write to us." |
| `/privacy` | Plain-language local-first privacy policy | `Privacy \| TextPulse` | "Privacy, in plain words." |
| `/terms` | Terms of use with limitation of liability | `Terms \| TextPulse` | "Terms of use." |

Notes for the builder:

- Guide content lives **below the tool on the same URL** in v1 (per the manifest route list).
  Standalone `/guides/*` pages are a phase-2 option only if the manifest is amended — do not
  create routes the sitemap would orphan, and never ship a dead internal link.
- Internal linking: each tool page links to the other two tools in plain sentences
  ("Need the URL version? Open the slug generator."), plus footer links to `/about`, `/contact`,
  `/privacy`, `/terms` and the "Built by Ayan" credit.
- Counting rules to publish on-page and encode in tests exactly once:
  - Words: sequences separated by whitespace; apostrophes inside a word do not split it
    ("don't" = 1 word); hyphenated compounds count as 1; numbers count as words; emoji and
    standalone punctuation do not count as words.
  - Characters: primary stat = all characters including spaces; secondary stat in the details
    row = characters excluding spaces.
  - Sentences: split on terminal punctuation clusters (`.`, `!`, `?`), ignoring decimals/abbreviations
    as far as the simple rule allows — publish the rule, do not over-engineer it.
  - Reading time: words ÷ 200 wpm (reading), words ÷ 130 wpm (speaking, if shown). State both
    assumptions beside the numbers; let the user adjust wpm later only if it costs no hero space.
  - Slug rules: lowercase, accents stripped, non-alphanumerics become single hyphens, no leading/
    trailing hyphens, repeated hyphens collapsed. Empty result falls back to `untitled-slug` text
    shown to the user — never an empty copy payload.

## 4. Required JSON-LD schema plan

Strict, valid JSON-LD on every indexable route. FAQ schema may only contain questions whose
answers are visible on that same page.

| Schema type | Where | Purpose / key fields |
|---|---|---|
| `Organization` | Site-wide (homepage graph) | TextPulse name, URL, logo (`/favicon.svg` or brand mark), contact email |
| `Person` | `/about` (+ linked from Organization `founder`) | Ayan, job title "Founder & Developer", image `/images/founder-ayan.webp`, email |
| `WebSite` | Site-wide | Name, URL, `inLanguage: "en"`, publisher link to Organization |
| `WebApplication` | `/`, `/case-converter`, `/slug-generator` (one per tool) | `applicationCategory` (UtilitiesApplication), `operatingSystem: "Any"`, `browserRequirements`, `offers` price 0, feature list naming the local-first behaviour |
| `FAQPage` | `/`, `/case-converter`, `/slug-generator` | Mirrors the visible FAQ section on that URL — same wording, no hidden extras |
| `BreadcrumbList` | `/case-converter`, `/slug-generator`, `/about`, `/contact`, `/privacy`, `/terms` | Home → tool/page trail |
| `WebPage` | Every route | Title, description, canonical URL, `inLanguage` |

Optional, only if the visible page genuinely supports it: `HowTo` for the slug steps (ordered
list must exist in HTML). Do not add `AggregateRating` or review schema — there are no reviews
to claim. Competitor baseline to beat: wordcounter.net ships zero schema nodes.

## 5. Performance budget (local-first, non-negotiable)

| Budget | Limit | How it is met |
|---|---|---|
| Outbound requests from tool pages | **Zero** (no analytics, no ads, no trackers, no CDN fonts) | Static output; `@fontsource/*` self-hosted; counting runs entirely in the browser |
| JS bundle | Manifest cap **250KB**; aim far below — one small island per tool | Astro static + Preact island only where interaction lives; no framework on legal/about pages |
| HTML per page | Lean static HTML (competitor: 133,813 bytes before ads) | No server rendering, no bloated toolbar markup |
| CLS | **< 0.05** | Reserved space for stats row; `tabular-nums`; fonts with `font-display: swap` + metric-matched fallbacks; no late-loading banner slots |
| Contrast | WCAG AA on every text pairing | Direction palettes in `01-directions.json` all verify ≥ 4.5:1 for normal text (see recommended-direction note) |
| Mobile ergonomics | 375px first; tap targets **>= 44px**; header **<= 80px**; zero sideways scroll | Textarea + Paste/Copy/Clear/Undo reachable in the first screen, thumb zone first |
| Images | Zero images > 250KB; hero needs none | SVG logo/favicon; founder photo is the only raster, already optimised |
| Resilience | Draft autosaves to localStorage/IndexedDB; reload restores it; Undo after Clear and after case conversion | Pure counting/case/slug logic in tested `*.test.ts` files; clamp empty/emoji/huge inputs; `URL.revokeObjectURL()` after any Blob download |
| Accessibility | Keyboard-tab reachable controls, visible focus, stats announced politely (`aria-live`, debounced) | Semantic landmarks; textarea has a real `<label>`; buttons say what they do ("Copy count summary") |

Success metric vs the competitor: first meaningful paint on a mid-range phone with the textarea
usable and counts live, versus an ad-heavy page that timed out a headless browser at 20 seconds.

## 6. Visual directions summary (detail in `01-directions.json`)

- **A — Paper & Ink Editorial (recommended).** Warm off-white paper (`#FAF7F0`), deep ink
  (`#1C1917`), one burnt-ember accent (`#9A3412`), Source Serif 4 headlines with Libre Franklin
  body. Hero concept: the live workspace *is* the hero — a ruled-paper writing sheet filling the
  first screen, with an ember counter strip pinned above it (Words / Characters / Reading time in
  large tabular numerals) and Paste, Copy, Clear, Undo as full-width thumb buttons beneath.
  Case and slug tools reuse the same sheet metaphor, so the whole site feels like one desk.
- **B — Terminal Editor.** Near-black workspace (`#111312`), pale ink, lime accent (`#B7E04A` with
  dark text on it), Space Grotesk + Inter with IBM Plex Mono numerals and labels. Hero concept: a
  dark editor pane with a mono status line (`WORDS 1,248 · CHARS 7,102 · READ 6 MIN`).
  Strongest for developers; weakest for long-form student/writer sessions in bright light.
  Note: B's palette is a dark-intended palette — if chosen, the build default must switch to a
  dark theme rather than forcing these colours into a light theme.
- **C — Print Poster.** Cream (`#FFF8EC`), near-black ink, signal-red accent (`#B42318`), Archivo
  at poster weights. Hero concept: the word count set at billboard scale ("1,248") above a
  no-frills textarea. Memorable and bold, but poster type eats the vertical space a counting tool
  needs on a 375px screen and can fatigue during a long drafting session.

### Bespoke hero / interactive workspace (all directions)

Homepage must ship a real live workspace, not a screenshot: textarea bound to the counters,
Paste from clipboard, Copy result, Clear with Undo, and draft restore on reload. Direction A
styles it as a paper sheet; B as an editor pane; C as a poster block. The interaction and the
copy stay identical across directions — only the skin changes.

## 7. Recommended direction

**Lock Direction A — Paper & Ink Editorial.**

Why it wins for this niche:

1. **It matches the primary audience.** Writers and students are the volume segments, and a
   paper-and-ink reading surface is the lowest-strain way to stare at text on a phone for an
   hour. B's dark terminal serves developers well but underserves the essay-at-midnight user;
   C's poster scale serves neither during a long session.
2. **It beats the competitor visually without borrowing its habits.** Wordcounter.net is white +
   `#428BCA` blue utility chrome. Warm paper, serif display type, and a single ember accent read
   as "a writer's desk" — an identity a student or novelist recognises instantly — while staying
   flat, solid, and fast.
3. **It protects the above-the-fold tool.** A's modest headline scale keeps the counter strip and
   textarea in the first screen at 375px with a <= 80px header. C spends that space on billboard
   type; B spends it on chrome.
4. **Contrast is proven, not hoped for.** Verified against the WCAG formula: ink on bg 16.35:1,
   muted on bg 7.13:1, white on ember accent 7.31:1 — every pairing passes AA for normal text
   (B and C also pass; A is recommended on audience fit, not contrast alone).
5. **Trust signalling.** A's editorial calm makes the "your text stays here" promise feel like a
   feature of a considered product, reinforced by the founder page (Ayan, Founder & Developer)
   and plain-word privacy copy. Copy stays concrete throughout: no inflated adjectives, no
   filler phrases, just what the tool does and where the text lives.

Fallback logic: choose B only if Ayan decides developers are the primary beachhead audience;
choose C only if brand memorability outranks drafting comfort. On the evidence in the X-Ray
dossier and the audience split above, A is the recommendation.
