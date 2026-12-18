import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeText,
  clampNumber,
  flowBand,
  formatDuration,
  keywordDensity,
  slugify,
  toCamelCase,
  toKebabCase,
  toLowerCaseText,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
  toUpperCaseText,
} from './textpulse.ts';

describe('analyzeText', () => {
  it('counts a normal paragraph', () => {
    const s = analyzeText('The quick brown fox jumps. It is a lazy test!\n\nSecond paragraph here.');
    assert.equal(s.words, 13);
    assert.equal(s.sentences, 3);
    assert.equal(s.paragraphs, 2);
    assert.equal(s.charactersNoSpaces > 0, true);
    assert.equal(s.readingSeconds, 4); // 13 words at 200wpm = 3.9s -> 4
  });

  it('returns all zeros for empty input', () => {
    const s = analyzeText('');
    assert.equal(s.words, 0);
    assert.equal(s.sentences, 0);
    assert.equal(s.readingSeconds, 0);
    assert.equal(s.speakingSeconds, 0);
    assert.deepEqual(s.sentenceLengths, []);
  });

  it('survives null, undefined, numbers and emoji', () => {
    assert.equal(analyzeText(null).words, 0);
    assert.equal(analyzeText(undefined).words, 0);
    assert.equal(analyzeText(42).words, 0);
    const emoji = analyzeText('💀💀 hello 💀 world');
    assert.equal(emoji.words, 2);
    assert.equal(emoji.characters, 16);
  });

  it('clamps NaN and Infinity speeds instead of producing NaN output', () => {
    const s = analyzeText('one two three four five', Number.NaN, Number.POSITIVE_INFINITY);
    assert.equal(Number.isFinite(s.readingSeconds), true);
    assert.equal(Number.isFinite(s.speakingSeconds), true);
    assert.equal(s.readingSeconds, 2); // fallback 200wpm: 5/200*60 = 1.5 -> 2
  });

  it('handles a very long input without throwing', () => {
    const s = analyzeText('word '.repeat(50000));
    assert.equal(s.words, 50000);
    assert.equal(s.sentences, 1);
  });
});

describe('clampNumber', () => {
  it('clamps, falls back, and never returns NaN/Infinity', () => {
    assert.equal(clampNumber(9999, 0, 100, 5), 100);
    assert.equal(clampNumber(-50, 0, 100, 5), 0);
    assert.equal(clampNumber('abc', 0, 100, 5), 5);
    assert.equal(clampNumber(Number.NaN, 0, 100, 5), 5);
    assert.equal(clampNumber(Number.POSITIVE_INFINITY, 0, 100, 5), 5);
  });
});

describe('formatDuration', () => {
  it('formats seconds and minutes', () => {
    assert.equal(formatDuration(0), '0 sec');
    assert.equal(formatDuration(45), '45 sec');
    assert.equal(formatDuration(60), '1 min');
    assert.equal(formatDuration(65), '1 min 5 sec');
    assert.equal(formatDuration(300), '5 min');
  });
  it('never emits NaN', () => {
    assert.equal(formatDuration('nope'), '0 sec');
    assert.equal(formatDuration(Number.NaN), '0 sec');
  });
});

describe('case conversion', () => {
  it('sentence case', () => {
    assert.equal(toSentenceCase('hELLO world. this IS a TEST'), 'Hello world. This is a test');
  });
  it('title case', () => {
    assert.equal(toTitleCase('the quick BROWN fox'), 'The Quick Brown Fox');
  });
  it('upper and lower', () => {
    assert.equal(toUpperCaseText('mixed Case'), 'MIXED CASE');
    assert.equal(toLowerCaseText('Mixed CASE'), 'mixed case');
  });
  it('camel, pascal, snake, kebab', () => {
    assert.equal(toCamelCase('my first post title'), 'myFirstPostTitle');
    assert.equal(toPascalCase('my first post'), 'MyFirstPost');
    assert.equal(toSnakeCase('My First Post'), 'my_first_post');
    assert.equal(toKebabCase('My First Post'), 'my-first-post');
  });
  it('empty input stays empty', () => {
    assert.equal(toTitleCase(''), '');
    assert.equal(toCamelCase('💀 💀'), '');
  });
});

describe('slugify', () => {
  it('makes clean lowercase hyphen slugs', () => {
    assert.equal(slugify('Hello World! This Is Great.'), 'hello-world-this-is-great');
  });
  it('strips accents and punctuation', () => {
    assert.equal(slugify('Café Über — déjà vu!'), 'cafe-uber-deja-vu');
  });
  it('collapses repeats and trims separators', () => {
    assert.equal(slugify('  --Hello   World-- '), 'hello-world');
  });
  it('supports underscore separator and max length', () => {
    assert.equal(slugify('Hello World Again', { separator: '_' }), 'hello_world_again');
    const long = slugify('word '.repeat(40), { maxLength: 20 });
    assert.equal(long.length <= 20, true);
    assert.equal(long.endsWith('-'), false);
  });
  it('empty and emoji-only input gives an empty slug', () => {
    assert.equal(slugify(''), '');
    assert.equal(slugify('💀💀'), '');
  });
});

describe('keywordDensity', () => {
  it('ranks repeated words with percentages', () => {
    const hits = keywordDensity('alpha beta alpha gamma alpha beta');
    assert.equal(hits[0].word, 'alpha');
    assert.equal(hits[0].count, 3);
    assert.equal(hits[0].percent, 50);
  });
  it('empty input gives no hits', () => {
    assert.deepEqual(keywordDensity(''), []);
  });
});

describe('flowBand', () => {
  it('maps lengths to bands and clamps hostile input', () => {
    assert.equal(flowBand(1), 0);
    assert.equal(flowBand(4), 1);
    assert.equal(flowBand(12), 2);
    assert.equal(flowBand(20), 3);
    assert.equal(flowBand(30), 4);
    assert.equal(flowBand(80), 5);
    assert.equal(flowBand(Number.NaN), 0);
  });
});
