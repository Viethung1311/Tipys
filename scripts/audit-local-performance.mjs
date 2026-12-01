/** Compare production builds on one local server with isolated API fixtures, never Supabase. */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import { OFFLINE_GAMES } from '../src/game/catalog.js';
import { defaultGuardSettings } from '../src/features/keyboard-guard/settings.js';
const [phase = 'before', root = 'dist'] = process.argv.slice(2);
let role = null;
const calls = [];
const empty = { items: [], total: 0, page: 1, unseen: 0, newItems: [], revision: 'audit' };
const server = createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    if (u.pathname === '/api/tipy') {
      const a = u.searchParams.get('action');
      calls.push(a);
      const user = role
        ? { user_id: 'audit-child', role, username: 'audit', full_name: 'Học sinh thử' }
        : null;
      let data;
      if (a === 'bootstrap')
        data = { configured: true, user, classes: [], games: OFFLINE_GAMES, notifications: empty };
      else if (a === 'avatar') data = { avatar: { animal: 'icon_01' } };
      else if (a === 'stars') {
        await new Promise((r) => setTimeout(r, 150));
        data = { stars: 0 };
      } else if (a === 'classes') data = { classes: [] };
      else if (a === 'notifications') data = empty;
      else if (a === 'guard_config')
        data = { game: { ...OFFLINE_GAMES[2], config: defaultGuardSettings() } };
      else data = {};
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
      return;
    }
    if (u.pathname.startsWith('/api/')) {
      res.writeHead(404);
      res.end();
      return;
    }
    const file = path.resolve(
      root,
      u.pathname === '/' || !path.extname(u.pathname) ? 'index.html' : '.' + u.pathname,
    );
    if (!file.startsWith(path.resolve(root) + path.sep)) throw Error('Outside root');
    const body = await readFile(file);
    const type =
      {
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.html': 'text/html',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
        '.woff2': 'font/woff2',
        '.ogg': 'audio/ogg',
        '.wav': 'audio/wav',
      }[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  } catch (e) {
    res.writeHead(404);
    res.end(e.message);
  }
});
await new Promise((r) => server.listen(4290, '127.0.0.1', r));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const result = {
  phase,
  conditions:
    'Chrome desktop 1440x900; cold contexts; same HTTP fixture server; gzip sizes computed from actual JS responses',
};
async function pageAt(hash) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage(),
    resources = [],
    errors = [];
  const bodies = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    const u = new URL(r.url());
    if (
      (r.ok() && u.pathname.startsWith('/assets/')) ||
      (r.ok() && u.pathname.startsWith('/guard-art/'))
    )
      bodies.push(
        r
          .body()
          .then((b) =>
            resources.push({
              url: u.pathname,
              bytes: b.length,
              gzip: u.pathname.endsWith('.js') ? gzipSync(b).length : 0,
            }),
          )
          .catch(() => {}),
      );
  });
  await page.goto('http://127.0.0.1:4290/' + hash);
  return {
    page,
    context,
    resources,
    errors,
    done: async () => {
      await page.waitForTimeout(400);
      await Promise.all(bodies);
    },
  };
}
try {
  role = null;
  let t = await pageAt('');
  await t.page.getByRole('heading', { name: /Học thật vui/ }).waitFor();
  await t.done();
  result.home = {
    jsRequests: t.resources.filter((x) => x.url.endsWith('.js')).length,
    jsBytes: t.resources.filter((x) => x.url.endsWith('.js')).reduce((n, x) => n + x.bytes, 0),
    jsGzipBytes: t.resources.reduce((n, x) => n + x.gzip, 0),
    errors: t.errors,
  };
  await t.context.close();
  t = await pageAt('#typing');
  await t.page.getByRole('heading', { name: 'Vệ binh bàn phím' }).waitFor();
  await t.done();
  result.library = {
    characters: (await t.page.locator('main').innerText()).length,
    repeatedReadyLabels: await t.page.getByText('SẴN SÀNG CHƠI', { exact: true }).count(),
    errors: t.errors,
  };
  await t.context.close();
  t = await pageAt('#typing/guard');
  await t.page.getByRole('button', { name: 'Chơi', exact: true }).waitFor();
  await t.page.waitForFunction(
    () => !document.querySelector('.guard-intro button[data-audio-control]')?.disabled,
  );
  await t.done();
  const art = t.resources.filter((x) => x.url.startsWith('/guard-art/'));
  result.guardIntro = {
    artRequests: art.length,
    artBytes: art.reduce((n, x) => n + x.bytes, 0),
    jsGzipBytes: t.resources.reduce((n, x) => n + x.gzip, 0),
    shipOriginalRequested: art.some((x) => x.url.endsWith('/ship.png')),
    errors: t.errors,
  };
  await t.context.close();
  role = 'student';
  t = await pageAt('');
  await t.page.getByText('Sao của bạn: 0', { exact: true }).waitFor();
  await t.done();
  calls.length = 0;
  await t.page.evaluate(() => {
    window.dispatchEvent(new Event('focus'));
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await t.page.waitForTimeout(500);
  result.returnToWindow = {
    starsReads: calls.filter((x) => x === 'stars').length,
    classesReads: calls.filter((x) => x === 'classes').length,
    errors: t.errors,
  };
  await t.context.close();
  await mkdir('test-results/local-audit', { recursive: true });
  await writeFile(`test-results/local-audit/${phase}.json`, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
