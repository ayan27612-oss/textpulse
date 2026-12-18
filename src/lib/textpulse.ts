/** Pure, chaos-proof text logic for TextPulse. No DOM, no I/O. */

export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  uniqueWords: number;
  avgSentenceWords: number;
  avgWordLength: number;
  longestSentenceWords: number;
  readingSeconds: number;
  speakingSeconds: number;
  sentenceLengths: number[];
}

export interface KeywordHit {
  word: string;
  count: number;
  percent: number;
}

export interface SlugOptions {
  separator?: string;
  maxLength?: number;
}

const WORD_RE = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;

function asText(input: unknown): string {
  return typeof input === 'string' ? input : '';
}

/** Clamp any hostile numeric input into a finite [min, max] range. */
export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  const safeFallback = Number.isFinite(fallback) ? fallback : min;
  if (!Number.isFinite(n)) return safeFallback;
  return Math.min(max, Math.max(min, n));
}

export function wordTokens(text: string): string[] {
  return asText(text).match(WORD_RE) ?? [];
}

export function sentenceLengths(text: string): number[] {
  const t = asText(text).trim();
  if (!t) return [];
  const parts = t
    .split(/[.!?…]+(?=\s|$)/)
    .map((p) => wordTokens(p).length)
    .filter((n) => n > 0);
  if (parts.length === 0) {
    const n = wordTokens(t).length;
    return n > 0 ? [n] : [];
  }
  return parts;
}

export function analyzeText(text: unknown, readingWpm: unknown = 200, speakingWpm: unknown = 130): TextStats {
  const t = asText(text);
  const tokens = wordTokens(t);
  const words = tokens.length;
  const lengths = sentenceLengths(t);
  const sentences = lengths.length;
  const paragraphs = t.trim()
    ? t.split(/\n\s*\n/).filter((p) => wordTokens(p).length > 0).length
    : 0;
  const lines = t ? t.split('\n').length : 0;
  const letters = tokens.reduce((sum, w) => sum + [...w].length, 0);
  const rWpm = clampNumber(readingWpm, 50, 500, 200);
  const sWpm = clampNumber(speakingWpm, 50, 400, 130);
  return {
    words,
    characters: [...t].length,
    charactersNoSpaces: [...t.replace(/\s/gu, '')].length,
    sentences,
    paragraphs,
    lines,
    uniqueWords: new Set(tokens.map((w) => w.toLowerCase())).size,
    avgSentenceWords: sentences > 0 ? Math.round((words / sentences) * 10) / 10 : 0,
    avgWordLength: words > 0 ? Math.round((letters / words) * 10) / 10 : 0,
    longestSentenceWords: lengths.length ? Math.max(...lengths) : 0,
    readingSeconds: words > 0 ? Math.round((words / rWpm) * 60) : 0,
    speakingSeconds: words > 0 ? Math.round((words / sWpm) * 60) : 0,
    sentenceLengths: lengths,
  };
}

/** Format a duration in seconds as "45 sec", "1 min 5 sec", "2 min". Never NaN. */
export function formatDuration(totalSeconds: unknown): string {
  const s = clampNumber(totalSeconds, 0, 60 * 60 * 24, 0);
  const rounded = Math.round(s);
  if (rounded < 60) return `${rounded} sec`;
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return secs === 0 ? `${mins} min` : `${mins} min ${secs} sec`;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'will', 'your', 'you', 'yours', 'our', 'ours', 'they',
  'them', 'then', 'than', 'into', 'over', 'under', 'about', 'after', 'before',
]);

export function keywordDensity(text: unknown, topN: unknown = 5): KeywordHit[] {
  const tokens = wordTokens(asText(text))
    .map((w) => w.toLowerCase())
    .filter((w) => [...w].length >= 3 && !STOP_WORDS.has(w));
  const total = tokens.length;
  if (total === 0) return [];
  const counts = new Map<string, number>();
  for (const w of tokens) counts.set(w, (counts.get(w) ?? 0) + 1);
  const n = clampNumber(topN, 1, 20, 5);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, Math.floor(n))
    .map(([word, count]) => ({ word, count, percent: Math.round((count / total) * 1000) / 10 }));
}

/* ---------------- Case conversion ---------------- */

export function toSentenceCase(text: unknown): string {
  const t = asText(text).toLowerCase();
  return t.replace(/(^\s*[\p{L}]|[.!?…]\s+[\p{L}])/gu, (m) => m.toUpperCase());
}

export function toTitleCase(text: unknown): string {
  return asText(text).toLowerCase().replace(/[\p{L}][\p{L}'’-]*/gu, (w) =>
    w.charAt(0).toUpperCase() + w.slice(1),
  );
}

export function toUpperCaseText(text: unknown): string {
  return asText(text).toUpperCase();
}

export function toLowerCaseText(text: unknown): string {
  return asText(text).toLowerCase();
}

function splitWords(text: string): string[] {
  return asText(text)
    .replace(/([\p{Ll}\d])([\p{Lu}])/gu, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

export function toCamelCase(text: unknown): string {
  const parts = splitWords(asText(text));
  return parts.map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1))).join('');
}

export function toPascalCase(text: unknown): string {
  return splitWords(asText(text))
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

export function toSnakeCase(text: unknown): string {
  return splitWords(asText(text)).join('_');
}

export function toKebabCase(text: unknown): string {
  return splitWords(asText(text)).join('-');
}

/* ---------------- Slug generation ---------------- */

export function slugify(text: unknown, options: SlugOptions = {}): string {
  const sep = options.separator === '_' ? '_' : '-';
  const max = Math.floor(clampNumber(options.maxLength ?? 80, 10, 200, 80));
  const ascii = asText(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .toLowerCase();
  let slug = ascii.replace(/[^a-z0-9]+/g, sep).replace(new RegExp(`${sep}{2,}`, 'g'), sep);
  slug = slug.replace(new RegExp(`^${sep}|${sep}$`, 'g'), '');
  if (slug.length > max) {
    slug = slug.slice(0, max);
    const lastSep = slug.lastIndexOf(sep);
    if (lastSep > Math.floor(max * 0.5)) slug = slug.slice(0, lastSep);
    slug = slug.replace(new RegExp(`${sep}$`), '');
  }
  return slug;
}

/** Map a sentence length (words) to its flow band index 0..5. */
export function flowBand(wordsInSentence: unknown): number {
  const n = clampNumber(wordsInSentence, 0, 100000, 0);
  if (n <= 1) return 0;
  if (n <= 6) return 1;
  if (n <= 15) return 2;
  if (n <= 25) return 3;
  if (n <= 39) return 4;
  return 5;
}
