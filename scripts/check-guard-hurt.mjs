import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { defaultGuardSettings } from '../src/features/keyboard-guard/settings.js';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
mkdirSync('test-results/guard-hurt', { recursive: true });
const report = [];
try {
  for (const scenario of ['damage-and-final', 'shield', 'muted']) {
    const page = await browser.newPage();
    const errors = [],
      requests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (r.url().includes('guard-audio')) requests.push(r.url());
    });
    await page.route('**/api/tipy**', (r) =>
      r.fulfill({ json: { configured: false, user: null, games: [] } }),
    );
    await page.addInitScript(
      ({ settings, muted }) => {
        localStorage.setItem('tipy-guard-config-v1', JSON.stringify(settings));
        localStorage.setItem(
          'tipy-audio',
          JSON.stringify({
            effectsEnabled: !muted,
            effectsVolume: 0.55,
            musicEnabled: false,
            musicVolume: 0.25,
          }),
        );
        HTMLElement.prototype.requestFullscreen = () => Promise.reject(Error('QA fallback'));
        window.hurtStarts = 0;
        window.hurtDecoded = false;
        const create = AudioContext.prototype.createBufferSource,
          decode = AudioContext.prototype.decodeAudioData;
        AudioContext.prototype.decodeAudioData = function (...args) {
          return decode.apply(this, args).then((b) => {
            if (Math.abs(b.duration - 0.22) < 0.001) window.hurtDecoded = true;
            return b;
          });
        };
        AudioContext.prototype.createBufferSource = function () {
          const s = create.call(this),
            start = s.start;
          s.start = function (...args) {
            if (Math.abs(s.buffer?.duration - 0.22) < 0.001) window.hurtStarts++;
            return start.apply(s, args);
          };
          return s;
        };
      },
      {
        settings: (() => {
          const s = defaultGuardSettings();
          s.stages[1].speed = 200;
          for (const w of s.stages[1].waves) {
            w.speed = 300;
            w.totalTargets = 8;
            w.maxActive = 1;
            w.spawnSeconds = 0.5;
          }
          return s;
        })(),
        muted: scenario === 'muted',
      },
    );
    await page.clock.install();
    await page.goto('http://127.0.0.1:4208/dev/keyboard-guard');
    await page.getByRole('button', { name: 'Chơi', exact: true }).click();
    await page.waitForFunction(() => window.hurtDecoded);
    let shieldSeen = false,
      afterShield = null;
    for (let i = 0; i < 1700; i++) {
      await page.clock.runFor(100);
      const state = await page.evaluate(() => ({
        hp: Number(document.querySelector('.guard-meters img')?.alt.match(/Máu (\d+)/)?.[1] ?? 0),
        energy: Number(
          document.querySelectorAll('.guard-meters img')[1]?.alt.match(/Năng lượng (\d+)/)?.[1] ??
            0,
        ),
        destroyed: Number(
          document.querySelector('.guard-progress')?.textContent.match(/Đã phá (\d+)/)?.[1] ?? 0,
        ),
        targets: [
          ...document.querySelectorAll('.guard-labels span[data-state=falling]:not([hidden])'),
        ]
          .filter(
            (e) =>
              e.getBoundingClientRect().top >= e.parentElement.getBoundingClientRect().top + 10,
          )
          .map((e) => e.textContent),
        hurt: window.hurtStarts,
      }));
      if (scenario === 'shield' && state.destroyed < 5) {
        for (const text of state.targets) {
          await page.getByRole('textbox', { name: 'Gõ từ để bắn' }).fill(text);
          await page.getByRole('textbox', { name: 'Gõ từ để bắn' }).press('Enter');
        }
      }
      if (scenario === 'shield' && state.energy === 5) shieldSeen = true;
      if (scenario === 'shield' && shieldSeen && state.energy === 0) {
        afterShield = state;
        assert.equal(state.hp, 5);
        assert.equal(state.hurt, 0);
        break;
      }
      if (await page.locator('.play-result').count()) break;
    }
    const hurt = await page.evaluate(() => window.hurtStarts);
    if (scenario === 'shield') {
      assert.ok(afterShield);
    } else {
      await page.getByRole('heading', { name: 'Tàu cần nghỉ một chút!', exact: true }).waitFor();
      assert.equal(hurt, scenario === 'muted' ? 0 : 5);
    }
    assert.equal(requests.filter((u) => u.endsWith('ship_hurt_a.wav')).length, 1);
    assert.deepEqual(errors, []);
    await page.screenshot({ path: 'test-results/guard-hurt/' + scenario + '.png' });
    report.push({
      scenario,
      hurtStarts: hurt,
      shieldBlocked: !!afterShield,
      sampleReads: 1,
      errors,
    });
    await page.close();
  }
  const preview = await browser.newPage();
  await preview.goto('http://127.0.0.1:4212/?sound=ship_hurt');
  await preview.locator('#mapping article').waitFor();
  assert.equal(await preview.locator('#mapping article').count(), 1);
  assert.equal(await preview.locator('#mapping article button').count(), 4);
  for (const button of await preview.locator('#mapping article button').all()) {
    await button.click();
    await preview.waitForTimeout(70);
    await preview.locator('#stop').click();
  }
  await preview.screenshot({ path: 'test-results/guard-hurt/comparison.png', fullPage: true });
  writeFileSync('test-results/guard-hurt/checks.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
