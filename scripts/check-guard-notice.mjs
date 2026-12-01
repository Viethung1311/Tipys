import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
mkdirSync('test-results/guard-notice', { recursive: true });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const writes = [];
    page.on('request', (r) => {
      if (r.method() === 'POST') writes.push(r.url());
    });
    await page.route('**/api/tipy**', (r) => r.fulfill({ json: { user: null } }));
    await page.addInitScript(() => {
      localStorage.setItem('viettelex.foreignIme', '1');
      localStorage.setItem('tipy-guard-input-language', 'english');
    });
    await page.goto('http://127.0.0.1:4208/dev/keyboard-guard');
    await page.getByRole('button', { name: 'Chơi', exact: true }).waitFor();
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await page.getByRole('button', { name: 'Chơi', exact: true }).click({ force: true });
    const field = page.getByRole('textbox', { name: 'Gõ từ để bắn' }),
      notice = page.locator('.guard-telex-notice');
    await page.waitForFunction(() => {
      const input = document.querySelector('.guard-input-layer input');
      return input && !input.disabled;
    });
    assert.equal(await page.getByLabel('Ngôn ngữ nhập').count(), 0);
    assert.equal(await page.locator('.guard-input-help').count(), 0);
    assert.match(await notice.innerText(), /Nhấn Enter để bắn!/);
    assert.equal(await field.evaluate((e) => e === document.activeElement), true);
    await field.pressSequentially('tieengs');
    assert.equal(await field.inputValue(), 'tiếng');
    assert.equal(await notice.getAttribute('data-visible'), 'true');
    await page.clock.runFor(32);
    const bounds = await page
      .locator('.guard-telex-notice,.guard-meters,.guard-input-layer')
      .evaluateAll((es) =>
        es.map((e) => {
          const r = e.getBoundingClientRect();
          return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
        }),
      );
    const [n, h, i] = bounds;
    assert.ok(n.x >= 0 && n.y >= 0 && n.right <= width && n.bottom <= height);
    assert.ok(n.right <= h.x || n.bottom <= h.y);
    assert.ok(n.bottom <= i.y || n.right <= i.x);
    await page.screenshot({ path: `test-results/guard-notice/${width}x${height}.png` });
    await page.clock.runFor(4967);
    assert.equal(await notice.getAttribute('data-visible'), 'true');
    await page.clock.runFor(1);
    assert.equal(await notice.getAttribute('data-visible'), 'false');
    await page.clock.runFor(180);
    await page.getByRole('button', { name: 'Tạm dừng', exact: true }).click({ force: true });
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click({ force: true });
    assert.equal(await notice.getAttribute('data-visible'), 'false');
    await field.fill('');
    await field.pressSequentially('dduowngf');
    assert.equal(await field.inputValue(), 'đường');
    assert.equal(await notice.getAttribute('data-visible'), 'false');
    await page.getByRole('button', { name: 'Thoát', exact: true }).click({ force: true });
    await page.getByRole('button', { name: 'Rời lượt chơi', exact: true }).click({ force: true });
    await page.getByRole('button', { name: 'Chơi', exact: true }).click({ force: true });
    assert.equal(await notice.getAttribute('data-visible'), 'true');
    await page.clock.runFor(2000);
    await page.getByRole('button', { name: 'Thoát', exact: true }).click({ force: true });
    await page.getByRole('button', { name: 'Rời lượt chơi', exact: true }).click({ force: true });
    await page.getByRole('button', { name: 'Chơi', exact: true }).click({ force: true });
    await field.waitFor();
    await page.clock.runFor(3000);
    assert.equal(await notice.getAttribute('data-visible'), 'true');
    await page.clock.runFor(2000);
    assert.equal(await notice.getAttribute('data-visible'), 'false');
    assert.equal(writes.length, 0);
    console.log({
      width,
      height,
      timeoutMs: 5000,
      focusKept: true,
      noOverlap: true,
      replayTimerIsolated: true,
      oldPreferencesIgnored: true,
      writes: 0,
    });
    await page.close();
  }
} finally {
  await browser.close();
}
