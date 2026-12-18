import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  analyzeText,
  clampNumber,
  flowBand,
  formatDuration,
  keywordDensity,
} from '../lib/textpulse';

const DRAFT_KEY = 'textpulse-analyzer-draft-v1';
const SPEED_KEY = 'textpulse-reading-speed-v1';

const SAMPLE =
  'The first draft is always a mess, and that is fine. Write it quickly, then count it, then cut it. A short sentence hits hard. A longer one can carry two ideas at once, but if it keeps going and going without a full stop, your reader starts to lose the thread somewhere around the middle. Counting words is not vanity. It tells you whether the essay fits the limit, whether the chapter matches the contract, and how long a stranger will spend with your page.';

/** Best-effort clipboard copy with a textarea fallback. Returns true on success. */
export async function copyToClipboard(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadText(filename: string, value: string): void {
  const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

function StatTile(props: { label: string; value: string; big?: boolean }) {
  return (
    <div class="tp-card px-4 py-3 min-w-0" style={{ background: 'var(--bg)' }}>
      <dt class="text-sm tp-muted font-semibold">{props.label}</dt>
      <dd class={`tp-num ${props.big ? 'text-3xl font-display font-bold' : 'text-xl font-bold'} mt-1`}>
        {props.value}
      </dd>
    </div>
  );
}

export default function Analyzer() {
  const [text, setText] = useState('');
  const [speedRaw, setSpeedRaw] = useState('200');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const previous = useRef<string>('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) setText(saved.slice(0, 200000));
      const speed = window.localStorage.getItem(SPEED_KEY);
      if (speed) setSpeedRaw(speed);
    } catch {
      /* storage unavailable: tool still works */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, text.slice(0, 200000));
    } catch {
      /* ignore quota/private mode */
    }
  }, [text]);

  const wpm = clampNumber(Number(speedRaw), 50, 500, 200);
  const stats = useMemo(() => analyzeText(text, wpm, 130), [text, wpm]);
  const keywords = useMemo(() => keywordDensity(text, 5), [text]);
  const flow = stats.sentenceLengths.slice(0, 200);
  const maxFlow = Math.max(1, ...flow);

  const replaceWith = (next: string) => {
    previous.current = text;
    setText(next);
    setCopied(false);
  };

  const onSpeed = (value: string) => {
    setSpeedRaw(value);
    const n = clampNumber(Number(value), 50, 500, 200);
    try {
      window.localStorage.setItem(SPEED_KEY, String(n));
    } catch {
      /* ignore */
    }
  };

  const onPaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        replaceWith(clip.slice(0, 500000));
        setNotice('Pasted from your clipboard.');
      } else {
        setNotice('Your clipboard looked empty. Tap the text box, then paste.');
      }
    } catch {
      setNotice('This browser blocked clipboard reading. Tap the text box, then paste (Ctrl+V or long-press).');
    }
  };

  const onCopy = async () => {
    if (!text) {
      setNotice('Nothing to copy yet — write or paste some text first.');
      return;
    }
    const ok = await copyToClipboard(text);
    setCopied(ok);
    setNotice(ok ? 'Copied. Your text is still in the box below.' : 'Copy was blocked. Select the text and copy it manually.');
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  };

  const onClear = () => {
    if (!text) return;
    replaceWith('');
    setNotice('Cleared. Undo brings it back.');
  };

  return (
    <section aria-label="Word counter tool" class="tp-card p-4 sm:p-6">
      <label for="tp-analyzer-text" class="font-bold text-base">
        Your text
      </label>
      <p class="tp-muted text-sm mt-1 mb-3">Counts update as you type. Nothing leaves this tab.</p>
      <textarea
        id="tp-analyzer-text"
        class="tp-textarea"
        rows={6}
        value={text}
        placeholder="Paste your essay, article, or README here…"
        onInput={(e) => {
          setText((e.target as HTMLTextAreaElement).value);
          setCopied(false);
        }}
      />

      <div class="flex flex-wrap gap-2 mt-4" role="group" aria-label="Text actions">
        <button type="button" class="tp-btn tp-btn-accent" onClick={onPaste}>
          Paste your text
        </button>
        <button type="button" class="tp-btn" onClick={onCopy} aria-live="polite">
          {copied ? 'Copied ✓' : 'Copy text'}
        </button>
        <button
          type="button"
          class="tp-btn"
          onClick={() => {
            replaceWith(SAMPLE);
            setNotice('Sample text loaded — edit it or clear it to try your own.');
          }}
        >
          Load sample text
        </button>
        <button
          type="button"
          class="tp-btn"
          onClick={() => {
            if (text) downloadText('textpulse-text.txt', text);
            else setNotice('Nothing to download yet.');
          }}
        >
          Download .txt
        </button>
        <button type="button" class="tp-btn tp-btn-ghost" onClick={onClear}>
          Clear
        </button>
        {previous.current !== '' && text === '' ? (
          <button
            type="button"
            class="tp-btn tp-btn-ghost"
            onClick={() => {
              setText(previous.current);
              previous.current = '';
              setNotice('Restored.');
            }}
          >
            Undo clear
          </button>
        ) : null}
      </div>

      {notice ? (
        <p class="text-sm mt-3 font-semibold" role="status">
          {notice}
        </p>
      ) : null}

      <dl class="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6" aria-label="Live text statistics">
        <StatTile label="Words" value={String(stats.words)} big />
        <StatTile label="Characters" value={String(stats.characters)} big />
        <StatTile label="Reading time" value={formatDuration(stats.readingSeconds)} big />
        <StatTile label="Sentences" value={String(stats.sentences)} big />
        {stats.words > 0 ? (
          <>
            <StatTile label="Characters (no spaces)" value={String(stats.charactersNoSpaces)} />
            <StatTile label="Speaking time" value={formatDuration(stats.speakingSeconds)} />
            <StatTile label="Paragraphs" value={String(stats.paragraphs)} />
            <StatTile label="Lines" value={String(stats.lines)} />
            <StatTile label="Unique words" value={String(stats.uniqueWords)} />
            <StatTile label="Avg. sentence (words)" value={String(stats.avgSentenceWords)} />
            <StatTile label="Avg. word length" value={String(stats.avgWordLength)} />
            <StatTile label="Longest sentence (words)" value={String(stats.longestSentenceWords)} />
          </>
        ) : null}
      </dl>

      {flow.length === 0 ? (
        <p class="tp-muted text-sm mt-6">
          Sentence flow — one bar per sentence — appears here as you write.
        </p>
      ) : (
        <div class="mt-6">
          <div class="flex items-end gap-1 h-14" aria-hidden="true">
            {flow.map((len, i) => (
              <span
                key={i}
                class={`tp-flow-band-${flowBand(len)} inline-block min-w-[3px] flex-1 rounded-sm`}
                style={{ height: `${Math.max(12, Math.round((len / maxFlow) * 100))}%` }}
                title={`${len} words`}
              />
            ))}
          </div>
          <p class="tp-muted text-sm mt-2">
            Sentence flow: one bar per sentence. Short bars punch, long bars ask more of the reader.
            Full bands are explained in the guide below.
          </p>
        </div>
      )}

      <div class="mt-6 flex flex-col sm:flex-row sm:items-end gap-3">
        <div class="flex-1 min-w-0">
          <label for="tp-reading-speed" class="font-semibold text-sm block mb-1">
            Your reading speed (words per minute)
          </label>
          <input
            id="tp-reading-speed"
            class="tp-input tp-num"
            type="number"
            inputmode="numeric"
            min="50"
            max="500"
            step="10"
            value={speedRaw}
            onInput={(e) => onSpeed((e.target as HTMLInputElement).value)}
          />
        </div>
        <p class="tp-muted text-sm sm:pb-3">
          Default 200. Reading time uses this speed. Speaking time stays fixed at 130 wpm.
        </p>
      </div>

      {keywords.length > 0 ? (
        <div class="mt-6">
          <h2 class="font-display font-bold text-lg">Most repeated words</h2>
          <ul class="mt-2 flex flex-wrap gap-2">
            {keywords.map((k) => (
              <li key={k.word} class="tp-card px-3 py-2 text-sm tp-num">
                <span class="font-bold">{k.word}</span>{' '}
                <span class="tp-muted">
                  {k.count}× · {k.percent}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
