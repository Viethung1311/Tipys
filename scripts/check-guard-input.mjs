import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const dir = 'test-results/guard-input';
mkdirSync(dir, { recursive: true });
writeFileSync(
  dir + '/modes.html',
  '<!doctype html><html lang="vi"><meta charset="utf-8"><div id="root"></div><script type="module" src="/scripts/fixtures/guard-input.jsx"></script></html>',
);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = [];
try {
  for (const mode of ['enter', 'auto']) {
    const page = await browser.newPage();
    const errors = [],
      network = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (r.url().includes('/api/')) network.push(r.url());
    });
    await page.goto(`http://127.0.0.1:4208/${dir}/modes.html?mode=${mode}`);
    const field = page.getByRole('textbox', { name: 'Gõ từ để bắn' }),
      state = () =>
        page
          .locator('#log')
          .innerText()
          .then((t) => JSON.parse(t.trim().split('\n').at(-1)));
    const reset = async () => {
      await page.getByRole('button', { name: 'Xóa nhật ký / lượt mới' }).click();
      await field.focus();
    };
    if (mode === 'enter') {
      await field.fill('duong');
      assert.equal((await state()).presses, 0);
      await field.press('Enter');
      assert.equal((await state()).presses, 1);
      assert.equal(await field.inputValue(), 'duong');
      await page.keyboard.down('Enter');
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      assert.equal((await state()).presses, 2);
      await field.fill('');
      await field.press('Enter');
      assert.equal((await state()).presses, 2);
      await reset();
    }
    for (const word of [
      'tiếng Việt',
      'trường học',
      'gia đình',
      'động vật',
      'thiên thạch',
      'phi thuyền',
      'nguyễn',
      'đường',
    ]) {
      await reset();
      await field.dispatchEvent('compositionstart');
      await field.fill(word.normalize('NFD'));
      assert.equal((await state()).bullets, 0);
      await page.keyboard.down('Enter');
      await field.dispatchEvent('compositionend', { data: word });
      await page.keyboard.up('Enter');
      if (mode === 'enter') {
        assert.equal((await state()).bullets, 0);
        assert.equal((await state()).presses, 0);
        await field.press('Enter');
        assert.equal((await state()).presses, 1);
      }
      assert.equal((await state()).bullets, 3);
      assert.equal(await field.inputValue(), '');
    }
    await reset();
    await field.fill('abcxyz');
    await field.press('Home');
    await page.keyboard.down('Delete');
    await page.keyboard.down('Delete');
    await page.keyboard.down('Delete');
    await page.keyboard.up('Delete');
    assert.equal(await field.inputValue(), 'xyz');
    await field.press('End');
    await page.keyboard.down('Backspace');
    await page.keyboard.down('Backspace');
    await page.keyboard.down('Backspace');
    await page.keyboard.up('Backspace');
    assert.equal(await field.inputValue(), '');
    await field.fill('trương học');
    await field.evaluate((e) => e.setSelectionRange(2, 5));
    await page.keyboard.insertText('ườn');
    if (mode === 'enter') assert.equal(await field.inputValue(), 'trường học');
    else assert.equal((await state()).bullets, 3);
    // Native selection and Unicode values must survive React without forced NFC rewriting.
    await field.fill('đường'.normalize('NFD') + ' x');
    const expected = 'đường'.normalize('NFD') + ' x';
    assert.equal(await field.inputValue(), expected);
    await field.press('Control+a');
    await field.press('Backspace');
    assert.equal(await field.inputValue(), '');
    assert.equal(network.length, 0);
    assert.deepEqual(errors, []);
    report.push({
      mode,
      words: 8,
      simulatedComposition: true,
      heldDeleteBackspace: true,
      selectionEditing: true,
      nfcComparison: true,
      businessRequests: 0,
      errors,
    });
    await page.close();
  }
  writeFileSync(dir + '/browser-input.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
