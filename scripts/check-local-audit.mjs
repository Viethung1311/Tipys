import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { OFFLINE_GAMES } from '../src/game/catalog.js';
import { defaultGuardSettings } from '../src/features/keyboard-guard/settings.js';
mkdirSync('test-results/local-audit', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }),
  report = [];
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await b.newPage({ viewport: { width, height } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/api/tipy**', (r) =>
      r.fulfill({ json: { configured: true, user: null, classes: [], games: OFFLINE_GAMES } }),
    );
    await p.goto('http://127.0.0.1:4208/#typing');
    await p.getByRole('heading', { name: 'Vệ binh bàn phím' }).waitFor();
    assert.equal(await p.locator('.game-card').count(), 3);
    assert.equal(await p.getByText('SẴN SÀNG CHƠI', { exact: true }).count(), 0);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const play = p.getByRole('button', { name: 'Chơi ngay', exact: true });
    await play.focus();
    await play.press('Enter');
    await p.getByRole('heading', { name: 'Vệ binh bàn phím', exact: true }).waitFor();
    assert.match(p.url(), /#typing\/guard$/);
    await p.waitForFunction(
      () =>
        document.querySelector('.guard-intro button[data-audio-control]') &&
        !document.querySelector('.guard-intro button[data-audio-control]').disabled,
    );
    await p.screenshot({ path: `test-results/local-audit/guard-intro-${width}.png` });
    await p.getByRole('button', { name: 'Về Gõ chữ', exact: true }).click();
    await p.locator('.game-card').first().waitFor();
    for (const card of await p.locator('.game-card').all()) {
      await card.scrollIntoViewIfNeeded();
      await p.waitForTimeout(450);
    }
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(700);
    await p.screenshot({ path: `test-results/local-audit/library-${width}.png`, fullPage: true });
    assert.deepEqual(errors, []);
    report.push({
      width,
      height,
      threeGames: true,
      keyboardLaunch: true,
      noHorizontalOverflow: true,
      errors,
    });
    await p.close();
  }
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:4208/dev/keyboard-guard');
  const manifest = JSON.parse(readFileSync('public/guard-art/optimized-manifest.json'));
  const pixels = await p.evaluate(async (files) => {
    const result = [];
    for (const f of files) {
      const canvas = document.createElement('canvas');
      canvas.width = f.width;
      canvas.height = f.height;
      const c = canvas.getContext('2d', { willReadFrequently: true }),
        read = async (url) => {
          const img = await createImageBitmap(await (await fetch(url)).blob());
          c.fillStyle = '#180e36';
          c.fillRect(0, 0, canvas.width, canvas.height);
          c.drawImage(img, 0, 0);
          img.close();
          return c.getImageData(0, 0, canvas.width, canvas.height).data;
        };
      const a = await read(f.source),
        z = await read(f.optimized);
      let different = 0,
        maxDifference = 0;
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== z[i]) different++;
        maxDifference = Math.max(maxDifference, Math.abs(a[i] - z[i]));
      }
      result.push({ source: f.source, differentChannels: different, maxDifference });
    }
    return result;
  }, manifest.files);
  for (const f of pixels) assert.ok(f.maxDifference <= 1, JSON.stringify(f));
  report.push({ decodedPixels: pixels });
  await p.close();
  const fallback = await b.newPage();
  await fallback.route('**/api/tipy**', (r) => r.fulfill({ json: { user: null } }));
  await fallback.route('**/guard-art/*.webp', (r) => r.abort());
  await fallback.goto('http://127.0.0.1:4208/dev/keyboard-guard');
  await fallback.waitForFunction(
    () =>
      document.querySelector('.guard-intro button[data-audio-control]') &&
      !document.querySelector('.guard-intro button[data-audio-control]').disabled,
  );
  assert.match(await fallback.locator('.guard-intro img').getAttribute('src'), /ship.png$/);
  await fallback.getByRole('button', { name: 'Chơi', exact: true }).click();
  const input = fallback.getByRole('textbox', { name: 'Gõ từ để bắn' });
  await input.waitFor();
  await fallback.waitForFunction(
    () => !document.querySelector('.guard-input-layer input').disabled,
  );
  await input.pressSequentially('dduowngf');
  assert.equal(await input.inputValue(), 'đường');
  report.push({ webpFailureFallsBackToPng: true, telexAfterDeferredLoad: true });
  await fallback.close();
  writeFileSync('test-results/local-audit/browser.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally {
  await b.close();
}
