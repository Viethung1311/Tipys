import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ART } from '../src/features/keyboard-guard/art.js';

test('focus and visibility share pending reads without retaining stale account data', async () => {
  const saved = {
    window: globalThis.window,
    document: globalThis.document,
    fetch: globalThis.fetch,
  };
  const w = new EventTarget(),
    d = new EventTarget();
  d.hidden = false;
  w.Event = Event;
  globalThis.window = w;
  globalThis.document = d;
  let calls = 0;
  const completions = [];
  globalThis.fetch = () => {
    calls++;
    return new Promise((resolve) =>
      completions.push(() => resolve({ ok: true, json: async () => ({ stars: 4 }) })),
    );
  };
  try {
    const { api, setApiIdentity } = await import('../src/game/backend.js?local-performance-audit');
    setApiIdentity({ user_id: 'a', role: 'student' });
    const reads = [];
    w.addEventListener('focus', () => reads.push(api('stars')));
    d.addEventListener('visibilitychange', () => reads.push(api('stars')));
    w.dispatchEvent(new Event('focus'));
    d.dispatchEvent(new Event('visibilitychange'));
    assert.equal(calls, 1);
    assert.equal(reads[0], reads[1]);
    completions.shift()();
    await Promise.all(reads);
    const stale = api('stars');
    assert.equal(calls, 2);
    setApiIdentity({ user_id: 'b', role: 'student' });
    const fresh = api('stars');
    assert.equal(calls, 3);
    completions.shift()();
    await assert.rejects(stale, /Tài khoản đã thay đổi/);
    completions.shift()();
    assert.deepEqual(await fresh, { stars: 4 });
  } finally {
    Object.assign(globalThis, saved);
  }
});

test('optimized artwork keeps original sources and only maps verified smaller copies', () => {
  const manifest = JSON.parse(
    readFileSync(new URL('../public/guard-art/optimized-manifest.json', import.meta.url)),
  );
  const hash = (b) => createHash('sha256').update(b).digest('hex');
  assert.equal(manifest.files.length, 7);
  for (const f of manifest.files) {
    const original = readFileSync(new URL('../public' + f.source, import.meta.url)),
      optimized = readFileSync(new URL('../public' + f.optimized, import.meta.url));
    assert.equal(hash(original), f.sourceSha256);
    assert.equal(hash(optimized), f.optimizedSha256);
    assert.ok(optimized.length < original.length);
    assert.ok(Object.values(ART).some((a) => a.src === f.source && a.optimizedSrc === f.optimized));
  }
  assert.equal(
    Object.keys(ART).includes('ship'),
    false,
    'static intro image is not decoded into the canvas cache',
  );
  const thumbnail = readFileSync(new URL('../public' + manifest.intro.optimized, import.meta.url));
  assert.ok(thumbnail.length < manifest.intro.sourceBytes);
  assert.equal(manifest.intro.width, 400);
});
