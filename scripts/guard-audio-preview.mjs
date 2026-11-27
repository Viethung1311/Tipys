// Local-only audio review server. It never mounts App or calls a business API.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(process.argv[2] || 'C:/Users/boof1/Pictures/Tài Nguyên/Vũ Trụ/Sounds');
const port = Number(process.env.GUARD_AUDIO_PORT || 4212);
const page = fileURLToPath(new URL('./guard-audio-preview.html', import.meta.url));
const repo = fileURLToPath(new URL('../', import.meta.url));
const types = {
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.opus': 'audio/ogg',
  '.webm': 'audio/webm',
};
function inside(file) {
  return file.startsWith(root + sep);
}
const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (
    !['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host) ||
    !['GET', 'HEAD'].includes(req.method)
  ) {
    res.writeHead(403).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(req.method === 'HEAD' ? undefined : readFileSync(page));
      return;
    }
    if (pathname === '/styles/tipy-font.css') {
      res.setHeader('Content-Type', 'text/css');
      res.end(readFileSync(resolve(repo, 'src/styles/tipy-font.css')));
      return;
    }
    if (/^\/assets\/fonts\/nunito-(latin|latin-ext|vietnamese)\.woff2$/.test(pathname)) {
      res.setHeader('Content-Type', 'font/woff2');
      res.end(readFileSync(resolve(repo, 'src', pathname.slice(1))));
      return;
    }
    if (pathname === '/inventory.json' || pathname === '/manifest.json') {
      const path = resolve(
        root,
        'Selected',
        pathname === '/inventory.json' ? 'AUDIO_INVENTORY.json' : 'preview-manifest.json',
      );
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(readFileSync(path));
      return;
    }
    if (!pathname.startsWith('/audio/')) {
      res.writeHead(404).end();
      return;
    }
    const file = resolve(root, pathname.slice(7)),
      type = types[extname(file).toLowerCase()];
    if (!inside(file) || !type || !existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    const size = statSync(file).size;
    res.setHeader('Content-Type', type);
    res.setHeader('Accept-Ranges', 'bytes');
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (req.headers.range && !range) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    let start = 0,
      end = size - 1;
    if (range) {
      start = Number(range[1]);
      end = range[2] ? Math.min(Number(range[2]), end) : end;
      if (start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${size}`,
      });
    } else res.writeHead(200, { 'Content-Type': type, 'Content-Length': size });
    if (req.method === 'HEAD') res.end();
    else
      createReadStream(file, { start, end })
        .on('error', () => res.destroy())
        .pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(port, '127.0.0.1', () =>
  console.log(`Nghe duyệt local: http://127.0.0.1:${port}\nNguồn: ${root}`),
);
