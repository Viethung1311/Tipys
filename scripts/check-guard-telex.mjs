import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const dir = 'test-results/guard-telex';
mkdirSync(dir, { recursive: true });
writeFileSync(
  dir + '/index.html',
  '<!doctype html><html lang="vi"><meta charset="utf-8"><div id="root"></div><script type="module" src="/scripts/fixtures/guard-input.jsx"></script></html>',
);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  const errors = [],
    requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().includes('/api/')) requests.push(r.url());
  });
  await page.goto('http://127.0.0.1:4208/' + dir + '/index.html');
  const input = page.getByRole('textbox', { name: 'Gõ từ để bắn' });
  await input.waitFor();
  await input.isEnabled();
  await page.waitForFunction(() => !document.querySelector('input').disabled);
  for (const [raw, want] of [
    ['tieengs', 'tiếng'],
    ['Vieetj', 'Việt'],
    ['truowngf', 'trường'],
    ['dduowngf', 'đường'],
    ['nguyeenx', 'nguyễn'],
    ['thieen thachj', 'thiên thạch'],
    ['tieengs Vieetj', 'tiếng Việt'],
    ['gia ddinhf', 'gia đình'],
    ['ddoongj vaatj', 'động vật'],
    ['aas', 'ấ'],
    ['aw', 'ă'],
    ['ass', 'as'],
    ['asz', 'a'],
  ]) {
    await input.fill('');
    await input.pressSequentially(raw, { delay: 12 });
    assert.equal(await input.inputValue(), want, raw);
    console.log(raw, want);
  }
  await input.fill('');
  await input.pressSequentially('tieengs');
  await input.press('Control+z');
  assert.equal(await input.inputValue(), 'tiêng');
  await input.press('Control+Shift+z');
  assert.equal(await input.inputValue(), 'tiếng');
  await input.fill('trương học');
  await input.evaluate((e) => e.setSelectionRange(2, 5));
  await input.pressSequentially('uownf');
  assert.equal(await input.inputValue(), 'trường học');
  await input.fill('');
  await input.pressSequentially('dduowngf');
  await input.pressSequentially('s');
  assert.equal(await input.inputValue(), 'đướng');
  await input.pressSequentially('z');
  assert.equal(await input.inputValue(), 'đương');
  await input.press('Home');
  await page.keyboard.down('Delete');
  await page.keyboard.down('Delete');
  await page.keyboard.up('Delete');
  assert.equal(await input.inputValue(), 'ơng');
  await input.press('End');
  await page.keyboard.down('Backspace');
  await page.keyboard.down('Backspace');
  await page.keyboard.up('Backspace');
  assert.equal(await input.inputValue(), 'ơ');
  await input.fill('');
  await input.dispatchEvent('compositionstart');
  await input.fill('tiếng Việt');
  await input.dispatchEvent('compositionend', { data: 'tiếng Việt' });
  assert.equal(await input.inputValue(), 'tiếng Việt');
  await page.getByRole('button', { name: 'Xóa nhật ký / lượt mới' }).click();
  await page.reload();
  await page.waitForFunction(() => !document.querySelector('input').disabled);
  const state = () =>
    page
      .locator('#log')
      .innerText()
      .then((t) => JSON.parse(t.trim().split('\n').at(-1)));
  await input.pressSequentially('dduowngf');
  assert.equal((await state()).presses, 0);
  assert.equal((await state()).bullets, 0);
  await input.press('Enter');
  assert.equal((await state()).presses, 1);
  assert.equal((await state()).bullets, 3);
  assert.equal(await input.inputValue(), '');
  await input.pressSequentially('sai');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.equal((await state()).presses, 2);
  assert.equal(await input.inputValue(), 'sai');
  await input.fill('');
  await input.press('Enter');
  assert.equal((await state()).presses, 2);
  // Browser text insertion/paste must remain literal, including already accented text.
  await page.keyboard.insertText('tiếng Việt');
  assert.equal(await input.inputValue(), 'tiếng Việt');
  await page.goto('http://127.0.0.1:4208/' + dir + '/index.html?mode=auto');
  await page.waitForFunction(() => !document.querySelector('input').disabled);
  await input.pressSequentially('truowngf hocj');
  assert.equal((await state()).bullets, 0);
  await input.press('Space');
  assert.equal((await state()).bullets, 3);
  assert.equal(await input.inputValue(), '');
  assert.deepEqual(errors, []);
  assert.equal(requests.length, 0);
  console.log({
    integratedTelex: true,
    undoRedo: true,
    editing: true,
    enterAndAuto: true,
    errors,
    requests,
  });
} finally {
  await browser.close();
}
