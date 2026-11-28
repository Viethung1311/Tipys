import test from 'node:test';
import assert from 'node:assert/strict';
import { createEngine, REPLACE, PASSTHROUGH } from '@viettelex/core';
import { TELEX_OPTIONS } from '../src/features/keyboard-guard/telex.js';
test('pinned VietTelex engine handles tone placement, case, escape and removal without answer data', async () => {
  const e = await createEngine(TELEX_OPTIONS);
  try {
    for (const [raw, want] of [
      ['aa', 'â'],
      ['aw', 'ă'],
      ['ee', 'ê'],
      ['oo', 'ô'],
      ['ow', 'ơ'],
      ['uw', 'ư'],
      ['dd', 'đ'],
      ['as', 'á'],
      ['af', 'à'],
      ['ar', 'ả'],
      ['ax', 'ã'],
      ['aj', 'ạ'],
      ['asz', 'a'],
      ['aaa', 'aa'],
      ['ass', 'as'],
      ['tieengs', 'tiếng'],
      ['Vieetj', 'Việt'],
      ['truowngf', 'trường'],
      ['dduowngf', 'đường'],
      ['nguyeenx', 'nguyễn'],
      ['thieen thachj', 'thiên thạch'],
    ]) {
      e.reset();
      e.resetContext();
      let text = '';
      for (const ch of raw) {
        const letter = /^[A-Za-z]$/.test(ch),
          a = letter ? e.feed(ch) : e.commitBoundary();
        if (a.kind === REPLACE) text = text.slice(0, text.length - a.backspaces) + a.insert;
        if (!letter || a.kind === PASSTHROUGH) text += ch;
      }
      assert.equal(text, want, raw);
    }
    e.reset();
    assert.equal(e.seed('đường'), true);
    const a = e.feed('s');
    assert.equal(a.kind, REPLACE);
    assert.equal('đường'.slice(0, 5 - a.backspaces) + a.insert, 'đướng');
    e.reset();
    e.seed('đương');
    const b = e.feed('f');
    assert.equal('đương'.slice(0, 5 - b.backspaces) + b.insert, 'đường');
  } finally {
    e.destroy();
  }
});
