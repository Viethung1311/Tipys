import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, relative, extname, basename } from 'node:path';
import { createHash } from 'node:crypto';
const root = resolve(process.argv[2] || 'C:/Users/boof1/Pictures/Tài Nguyên/Vũ Trụ/Sounds');
const selected = resolve(root, 'Selected');
mkdirSync(selected, { recursive: true });
const extensions = new Set(['.mp3', '.ogg', '.wav', '.flac', '.m4a', '.aac', '.opus', '.webm']);
const files = [],
  other = [],
  archives = [],
  hashes = new Map();
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
function scan(folder) {
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    if (item.isSymbolicLink() || item.name === 'Selected') continue;
    const path = resolve(folder, item.name),
      source = relative(root, path).replaceAll('\\', '/');
    if (item.isDirectory()) {
      scan(path);
      continue;
    }
    const extension = extname(path).toLowerCase(),
      bytes = readFileSync(path),
      sha256 = hash(bytes);
    if (extension === '.zip') {
      archives.push({ source, sha256, bytes: bytes.length });
      continue;
    }
    if (!extensions.has(extension)) {
      other.push({ source, bytes: bytes.length });
      continue;
    }
    const pack = source.split('/')[0] === 'Extracted' ? source.split('/')[1] : null;
    const licensePath = pack ? `Extracted/${pack}/License.txt` : null;
    const hasLicense = licensePath && existsSync(resolve(root, licensePath));
    const text = hasLicense ? readFileSync(resolve(root, licensePath), 'utf8') : '';
    const format =
      bytes.subarray(0, 4).toString() === 'OggS'
        ? 'ogg'
        : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WAVE'
          ? 'wav'
          : bytes.subarray(0, 3).toString() === 'ID3' ||
              (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
            ? 'mp3'
            : 'unknown';
    files.push({
      source,
      extension,
      format,
      bytes: statSync(path).size,
      sha256,
      duplicateOf: hashes.get(sha256) || null,
      preview: basename(path).toLowerCase() === 'preview.ogg',
      license: /CC0/.test(text)
        ? 'Kenney · CC0 (License.txt kèm gói)'
        : 'Chưa có giấy phép kèm theo',
      licensePath,
      author: pack
        ? 'Kenney / Kenney Vleugels (theo License.txt)'
        : 'Chưa xác minh tác giả; chỉ có tên file',
    });
    if (!hashes.has(sha256)) hashes.set(sha256, source);
  }
}
scan(root);
writeFileSync(
  resolve(selected, 'AUDIO_INVENTORY.json'),
  JSON.stringify({ root, files, other, archives, listened: false, loopAuditioned: false }, null, 2),
);
console.log(
  JSON.stringify({
    audioFiles: files.length,
    byteDuplicates: files.filter((f) => f.duplicateOf).length,
    archives: archives.length,
    otherFiles: other.length,
  }),
);
