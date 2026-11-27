import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
const root = resolve(process.argv[2] || 'C:/Users/boof1/Pictures/Tài Nguyên/Vũ Trụ/Sounds');
const inventory = JSON.parse(readFileSync(resolve(root, 'Selected/AUDIO_INVENTORY.json')));
const manifest = JSON.parse(readFileSync(resolve(root, 'Selected/preview-manifest.json')));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = {
  audioFiles: inventory.files.length,
  selectedFiles: new Set(manifest.mapping.map((r) => r.selected)).size,
  heardByAssistant: false,
  verifiedLoops: 0,
  viewports: [],
};
mkdirSync('test-results/guard-audio', { recursive: true });
try {
  for (const row of manifest.mapping) {
    if (row.hurtCandidates) {
      for (const c of row.hurtCandidates)
        assert.deepEqual(
          readFileSync(resolve(root, 'Selected', c.selected)),
          readFileSync('public/guard-audio/' + c.key + '.wav'),
        );
      continue;
    }
    const original = readFileSync(resolve(root, row.source)),
      copy = readFileSync(resolve(root, 'Selected', row.selected));
    assert.deepEqual(copy, original);
    assert.equal(row.loopVerified, false);
    assert.equal(row.listened, false);
  }
  for (const file of [...inventory.files, ...inventory.archives])
    assert.equal(
      createHash('sha256')
        .update(readFileSync(resolve(root, file.source)))
        .digest('hex'),
      file.sha256,
    );
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    const requests = [],
      errors = [];
    page.on('request', (r) => requests.push(r.url()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:4212/');
    await page.locator('#mapping article').first().waitFor();
    assert.equal(await page.locator('#mapping article').count(), 35);
    assert.equal(
      requests.filter((url) => url.includes('/audio/')).length,
      0,
      'no automatic audio loading/playback',
    );
    assert.equal(await page.locator('audio[autoplay]').count(), 0);
    await page.locator('#group').selectOption('Ship');
    assert.equal(await page.locator('#mapping article').count(), 7);
    await page.locator('#search').fill('laser');
    await page.locator('#group').selectOption('all');
    assert.equal(await page.locator('#mapping article').count(), 1);
    const buttons = page.locator('#mapping article button');
    await buttons.first().click();
    await page.waitForFunction(() =>
      document.querySelector('#status').textContent.startsWith('Đang phát:'),
    );
    await page.waitForTimeout(100);
    await buttons.nth(1).click();
    assert.equal(await page.locator('[data-playing]').count(), 1, 'one player/cue only');
    await page.locator('#stop').click();
    assert.equal(await page.locator('[data-playing]').count(), 0);
    await page.locator('#search').fill('');
    await page.locator('#group').selectOption('Music');
    await page.locator('#loop').check();
    await page.locator('#volume').fill('0.18');
    await page.locator('#volume').dispatchEvent('input');
    assert.equal(await page.locator('#level').innerText(), '18%');
    await page
      .locator('#mapping article')
      .first()
      .getByRole('button', { name: 'Phát', exact: true })
      .first()
      .click();
    await page.waitForTimeout(300);
    await page.locator('#stop').click();
    await page.locator('#group').selectOption('all');
    await page.screenshot({
      path: `test-results/guard-audio/${viewport.width}.png`,
      fullPage: false,
    });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    assert.deepEqual(errors, []);
    assert.ok(requests.every((url) => new URL(url).origin === 'http://127.0.0.1:4212'));
    assert.equal(requests.filter((url) => url.includes('/api/')).length, 0);
    const filename = manifest.mapping[0].selected.split('/').map(encodeURIComponent).join('/');
    const range = await page.request.get('http://127.0.0.1:4212/audio/Selected/' + filename, {
      headers: { Range: 'bytes=0-31' },
    });
    assert.equal(range.status(), 206);
    assert.equal((await range.body()).length, 32);
    const bad = await page.request.get('http://127.0.0.1:4212/audio/%2e%2e%2f%2e%2e%2fAGENTS.md');
    assert.equal(bad.status(), 404);
    report.viewports.push({
      ...viewport,
      noAutoplay: true,
      businessRequests: 0,
      singlePlayer: true,
      rangeSeeking: true,
      consoleErrors: errors,
    });
    await page.close();
  }
  writeFileSync('test-results/guard-audio/checks.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
