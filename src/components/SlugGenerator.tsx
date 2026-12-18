import { useEffect, useMemo, useState } from 'preact/hooks';
import { clampNumber, slugify } from '../lib/textpulse';
import { copyToClipboard } from './Analyzer';

const DRAFT_KEY = 'textpulse-slug-draft-v1';

export default function SlugGenerator() {
  const [title, setTitle] = useState('');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [maxRaw, setMaxRaw] = useState('80');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) setTitle(saved.slice(0, 2000));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, title.slice(0, 2000));
    } catch {
      /* ignore */
    }
  }, [title]);

  const maxLength = clampNumber(Number(maxRaw), 10, 200, 80);
  const slug = useMemo(() => slugify(title, { separator, maxLength }), [title, separator, maxLength]);

  const onCopy = async () => {
    if (!slug) {
      setNotice('Type a headline first — the slug will appear here.');
      return;
    }
    const ok = await copyToClipboard(slug);
    setCopied(ok);
    setNotice(ok ? 'Slug copied.' : 'Copy was blocked. Long-press the slug and copy it manually.');
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section aria-label="URL slug generator tool" class="tp-card p-4 sm:p-6">
      <label for="tp-slug-title" class="font-bold text-base">
        Headline or title
      </label>
      <p class="tp-muted text-sm mt-1 mb-3">
        Type the title exactly as you would publish it. TextPulse strips accents and punctuation,
        then joins the words into a clean URL slug.
      </p>
      <input
        id="tp-slug-title"
        class="tp-input"
        type="text"
        value={title}
        placeholder="e.g. How to Make Café-Style Cold Brew at Home!"
        autocomplete="off"
        onInput={(e) => {
          setTitle((e.target as HTMLInputElement).value);
          setCopied(false);
        }}
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
        <div>
          <span id="tp-slug-sep-label" class="font-semibold text-sm block mb-2">
            Word separator
          </span>
          <div class="flex gap-2" role="group" aria-labelledby="tp-slug-sep-label">
            <button
              type="button"
              class={`tp-btn flex-1 ${separator === '-' ? 'tp-btn-accent' : ''}`}
              aria-pressed={separator === '-'}
              onClick={() => setSeparator('-')}
            >
              Hyphen — recommended
            </button>
            <button
              type="button"
              class={`tp-btn flex-1 ${separator === '_' ? 'tp-btn-accent' : ''}`}
              aria-pressed={separator === '_'}
              onClick={() => setSeparator('_')}
            >
              Underscore
            </button>
          </div>
        </div>
        <div>
          <label for="tp-slug-max" class="font-semibold text-sm block mb-2">
            Maximum length (characters)
          </label>
          <input
            id="tp-slug-max"
            class="tp-input tp-num"
            type="number"
            inputmode="numeric"
            min="10"
            max="200"
            step="5"
            value={maxRaw}
            onInput={(e) => setMaxRaw((e.target as HTMLInputElement).value)}
          />
        </div>
      </div>

      <div class="mt-6">
        <span id="tp-slug-output-label" class="font-semibold text-sm block mb-2">
          Your slug
        </span>
        <output
          aria-labelledby="tp-slug-output-label"
          class="block tp-card px-4 py-4 text-base sm:text-lg font-mono break-words"
          style={{ background: 'var(--bg)' }}
        >
          {slug || <span class="tp-muted font-sans">your-slug-will-appear-here</span>}
        </output>
        <p class="tp-muted text-sm mt-2 tp-num">
          {slug.length} characters
          {title.trim() && !slug ? ' — that title has no letters or numbers to keep.' : ''}
        </p>
      </div>

      <div class="flex flex-wrap gap-2 mt-4">
        <button type="button" class="tp-btn tp-btn-accent" onClick={onCopy} aria-live="polite">
          {copied ? 'Copied ✓' : 'Copy slug'}
        </button>
        <button
          type="button"
          class="tp-btn tp-btn-ghost"
          onClick={() => {
            setTitle('');
            setCopied(false);
            setNotice('Cleared.');
          }}
        >
          Clear
        </button>
      </div>

      {notice ? (
        <p class="text-sm mt-3 font-semibold" role="status">
          {notice}
        </p>
      ) : null}
    </section>
  );
}
