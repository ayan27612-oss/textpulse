import { useEffect, useRef, useState } from 'preact/hooks';
import {
  toCamelCase,
  toKebabCase,
  toLowerCaseText,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
  toUpperCaseText,
  analyzeText,
} from '../lib/textpulse';
import { copyToClipboard } from './Analyzer';

const DRAFT_KEY = 'textpulse-case-draft-v1';

const CASES: Array<{ id: string; label: string; apply: (t: string) => string }> = [
  { id: 'sentence', label: 'Sentence case', apply: toSentenceCase },
  { id: 'title', label: 'Title Case', apply: toTitleCase },
  { id: 'upper', label: 'UPPERCASE', apply: toUpperCaseText },
  { id: 'lower', label: 'lowercase', apply: toLowerCaseText },
  { id: 'camel', label: 'camelCase', apply: toCamelCase },
  { id: 'pascal', label: 'PascalCase', apply: toPascalCase },
  { id: 'snake', label: 'snake_case', apply: toSnakeCase },
  { id: 'kebab', label: 'kebab-case', apply: toKebabCase },
];

export default function CaseConverter() {
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const previous = useRef<string>('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) setText(saved.slice(0, 200000));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, text.slice(0, 200000));
    } catch {
      /* ignore */
    }
  }, [text]);

  const convert = (apply: (t: string) => string, label: string) => {
    if (!text.trim()) {
      setNotice('Write or paste some text first, then pick a case.');
      return;
    }
    previous.current = text;
    setText(apply(text));
    setCopied(false);
    setNotice(`Converted to ${label}. Undo is below if that was not what you meant.`);
  };

  const onCopy = async () => {
    if (!text) {
      setNotice('Nothing to copy yet.');
      return;
    }
    const ok = await copyToClipboard(text);
    setCopied(ok);
    setNotice(ok ? 'Copied.' : 'Copy was blocked. Select the text and copy it manually.');
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  };

  const stats = analyzeText(text);

  return (
    <section aria-label="Case converter tool" class="tp-card p-4 sm:p-6">
      <label for="tp-case-text" class="font-bold text-base">
        Your text
      </label>
      <p class="tp-muted text-sm mt-1 mb-3">
        Paste anything, tap a case, done. Every conversion runs in this tab — nothing is uploaded.
      </p>
      <textarea
        id="tp-case-text"
        class="tp-textarea"
        rows={7}
        value={text}
        placeholder="e.g. the quick brown fox jumps over the lazy dog"
        onInput={(e) => {
          setText((e.target as HTMLTextAreaElement).value);
          setCopied(false);
        }}
      />

      <div class="flex flex-wrap gap-2 mt-4" role="group" aria-label="Choose a case">
        {CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            class="tp-btn flex-1 min-w-[140px]"
            onClick={() => convert(c.apply, c.label)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div class="flex flex-wrap gap-2 mt-4">
        <button type="button" class="tp-btn tp-btn-accent" onClick={onCopy} aria-live="polite">
          {copied ? 'Copied ✓' : 'Copy text'}
        </button>
        {previous.current !== '' ? (
          <button
            type="button"
            class="tp-btn"
            onClick={() => {
              setText(previous.current);
              previous.current = '';
              setCopied(false);
              setNotice('Restored the text from before the last conversion.');
            }}
          >
            Undo conversion
          </button>
        ) : null}
        <button
          type="button"
          class="tp-btn tp-btn-ghost"
          onClick={() => {
            if (!text) return;
            previous.current = text;
            setText('');
            setCopied(false);
            setNotice('Cleared. Undo conversion brings it back.');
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

      <p class="tp-muted text-sm mt-5 tp-num">
        {stats.words} words · {stats.characters} characters · {stats.sentences} sentences
      </p>
    </section>
  );
}
