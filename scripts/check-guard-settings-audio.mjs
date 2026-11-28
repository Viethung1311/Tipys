import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { defaultGuardSettings } from '../src/features/keyboard-guard/settings.js';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
mkdirSync('test-results/guard-input', { recursive: true });
try {
  const page = await browser.newPage();
  const errors = [],
    calls = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().includes('/api/')) calls.push(r.method() + ' ' + r.url());
  });
  await page.route('**/api/tipy**', (r) =>
    r.fulfill({ json: { user: { user_id: 'qa-admin', role: 'admin', full_name: 'Admin thử' } } }),
  );
  const settings = defaultGuardSettings();
  settings.stages[1].speed = 200;
  for (const w of settings.stages[1].waves) {
    w.speed = 300;
    w.totalTargets = 3;
    w.maxActive = 1;
    w.spawnSeconds = 0.5;
  }
  await page.addInitScript((settings) => {
    localStorage.setItem('tipy-guard-config-v1', JSON.stringify(settings));
    localStorage.setItem(
      'tipy-audio',
      JSON.stringify({
        effectsEnabled: true,
        effectsVolume: 0.4,
        musicEnabled: true,
        musicVolume: 0.3,
      }),
    );
    HTMLElement.prototype.requestFullscreen = () => Promise.reject(Error('QA denied'));
    window.audioTrace = { loops: 0, maxLoops: 0, oscillators: 0, clips: [] };
    const bytes = new WeakMap(),
      buffers = new WeakMap(),
      fetchOriginal = window.fetch;
    window.fetch = async (...args) => {
      const r = await fetchOriginal(...args);
      if (String(args[0]).includes('/guard-audio/')) {
        const ab = r.arrayBuffer.bind(r);
        r.arrayBuffer = async () => {
          const b = await ab();
          bytes.set(b, String(args[0]));
          return b;
        };
      }
      return r;
    };
    const decode = AudioContext.prototype.decodeAudioData,
      create = AudioContext.prototype.createBufferSource,
      osc = AudioContext.prototype.createOscillator;
    AudioContext.prototype.decodeAudioData = function (b, ...args) {
      return decode.call(this, b, ...args).then((audio) => {
        buffers.set(audio, bytes.get(b));
        return audio;
      });
    };
    AudioContext.prototype.createOscillator = function (...args) {
      window.audioTrace.oscillators++;
      return osc.apply(this, args);
    };
    AudioContext.prototype.createBufferSource = function () {
      const source = create.call(this),
        start = source.start,
        stop = source.stop;
      let active = false;
      source.start = function (...args) {
        if (source.loop) {
          active = true;
          window.audioTrace.loops++;
          window.audioTrace.maxLoops = Math.max(
            window.audioTrace.maxLoops,
            window.audioTrace.loops,
          );
        } else window.audioTrace.clips.push(buffers.get(source.buffer));
        return start.apply(source, args);
      };
      source.stop = function (...args) {
        if (active) {
          active = false;
          window.audioTrace.loops--;
        }
        return stop.apply(source, args);
      };
      return source;
    };
  }, settings);
  await page.clock.install();
  await page.goto('http://127.0.0.1:4208/dev/keyboard-guard');
  await page.getByRole('button', { name: 'Chơi', exact: true }).click();
  await page.waitForFunction(() => window.audioTrace.loops === 1);
  const field = page.getByRole('textbox', { name: 'Gõ từ để bắn' });
  const before = calls.length;
  await field.fill('sai');
  assert.equal(await page.getByText('Chưa đúng', { exact: true }).count(), 0);
  await field.press('Enter');
  await page.getByText('Chưa đúng', { exact: true }).waitFor();
  assert.equal(calls.length, before);
  await page.getByRole('button', { name: 'Tạm dừng', exact: true }).click();
  await page.waitForFunction(() => window.audioTrace.loops === 0);
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await page.waitForFunction(() => window.audioTrace.loops === 1);
  await page.getByRole('button', { name: 'Cài đặt', exact: true }).click();
  await page.waitForFunction(() => window.audioTrace.loops === 0);
  await page.getByLabel('Cách xác nhận từ', { exact: true }).selectOption('auto');
  await page.getByRole('button', { name: 'Lưu', exact: true }).click();
  await page
    .getByText('Đã lưu trên trình duyệt này. Áp dụng từ lượt chơi mới.', { exact: true })
    .waitFor();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('tipy-guard-config-v1')).confirmationMode,
    ),
    'auto',
  );
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await field.fill('');
  // The current snapshot remains Enter even though the next configuration is automatic.
  let word = null;
  for (let i = 0; i < 80 && !word; i++) {
    await page.clock.runFor(100);
    word = await page
      .locator('.guard-labels span[data-state=falling]:not([hidden])')
      .evaluateAll(
        (es) =>
          es.find(
            (e) =>
              e.getBoundingClientRect().top >= e.parentElement.getBoundingClientRect().top + 10,
          )?.textContent,
      );
  }
  await field.fill(word);
  assert.equal(await field.inputValue(), word);
  await field.press('Enter');
  await page.getByText('Đã bắn!', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Thoát', exact: true }).click();
  await page.getByRole('button', { name: 'Rời lượt chơi', exact: true }).click();
  await page.getByRole('button', { name: 'Chơi', exact: true }).click();
  assert.match(await page.locator('.guard-telex-notice').innerText(), /Gõ đúng từ để bắn./);
  for (let i = 0; i < 1500; i++) {
    await page.clock.runFor(100);
    if (await page.locator('.play-result').count()) break;
    if (i >= 50)
      assert.equal(await page.locator('.guard-telex-notice').getAttribute('data-visible'), 'false');
    const targets = await page
      .locator('.guard-labels span[data-state=falling]:not([hidden])')
      .evaluateAll((es) =>
        es
          .filter(
            (e) =>
              e.getBoundingClientRect().top >= e.parentElement.getBoundingClientRect().top + 10,
          )
          .map((e) => e.textContent),
      );
    for (const text of targets) {
      await field.fill(text);
      await field.press('Enter');
    }
  }
  await page.getByRole('heading', { name: 'Hoàn thành tốt', exact: true }).waitFor();
  await page.waitForFunction(() => window.audioTrace.loops === 0);
  const trace = await page.evaluate(() => window.audioTrace);
  assert.equal(trace.maxLoops, 1);
  assert.equal(trace.oscillators, 0);
  assert.ok(trace.clips.some((s) => s?.includes('boost_heavy_start')));
  assert.ok(trace.clips.some((s) => s?.includes('boost_light_start')));
  assert.ok(trace.clips.some((s) => s?.includes('music_results')));
  assert.equal(calls.filter((c) => c.startsWith('POST')).length, 0);
  assert.deepEqual(errors, []);
  writeFileSync(
    'test-results/guard-input/settings-audio.json',
    JSON.stringify({ trace, calls, errors }, null, 2),
  );
  console.log(
    JSON.stringify({
      maxLoops: trace.maxLoops,
      oldSynthVoices: trace.oscillators,
      clips: trace.clips.length,
      settingsSaved: true,
      snapshotKept: true,
      allThreeWaves: true,
      writeRequests: 0,
      errors,
    }),
  );
} finally {
  await browser.close();
}
