// Derive short audition candidates; originals and the previous selected hurt remain unchanged.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve('C:/Users/boof1/Pictures/Tài Nguyên/Vũ Trụ/Sounds');
const selected = resolve(root, 'Selected'),
  inventory = JSON.parse(readFileSync(resolve(selected, 'AUDIO_INVENTORY.json')));
const choices = [
  {
    key: 'ship_hurt_a',
    duration: 0.22,
    impact: 'impactSoft_medium_002',
    electronic: 'phaserDown2',
    gain: 0.1,
  },
  {
    key: 'ship_hurt_b',
    duration: 0.24,
    impact: 'impactGeneric_light_001',
    electronic: 'phaseJump3',
    gain: 0.08,
  },
  {
    key: 'ship_hurt_c',
    duration: 0.26,
    impact: 'impactWood_light_000',
    electronic: 'pepSound2',
    gain: 0.09,
  },
];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4212');
  for (const c of choices) {
    c.sources = [
      `Extracted/kenney_impact-sounds/Audio/${c.impact}.ogg`,
      `Extracted/kenney_digital-audio/Audio/${c.electronic}.ogg`,
    ];
    for (const s of c.sources)
      if (!inventory.files.find((f) => f.source === s && f.decoded))
        throw Error('Missing source ' + s);
    const pcm = await page.evaluate(async (c) => {
      const ctx = new OfflineAudioContext(1, Math.round(c.duration * 48000), 48000);
      for (const [i, file] of c.sources.entries()) {
        const response = await fetch('/audio/' + file.split('/').map(encodeURIComponent).join('/'));
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = buffer;
        const start = i ? 0.008 : 0,
          level = i ? c.gain : 0.7;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(level, start + 0.004);
        gain.gain.setValueAtTime(level, c.duration - 0.04);
        gain.gain.linearRampToValueAtTime(0, c.duration);
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(start);
        source.stop(c.duration);
      }
      return Array.from((await ctx.startRendering()).getChannelData(0));
    }, c);
    const peak = Math.max(...pcm.map(Math.abs)),
      scale = peak > 0.55 ? 0.55 / peak : 1;
    const bytes = Buffer.alloc(44 + pcm.length * 2);
    bytes.write('RIFF');
    bytes.writeUInt32LE(bytes.length - 8, 4);
    bytes.write('WAVEfmt ', 8);
    bytes.writeUInt32LE(16, 16);
    bytes.writeUInt16LE(1, 20);
    bytes.writeUInt16LE(1, 22);
    bytes.writeUInt32LE(48000, 24);
    bytes.writeUInt32LE(96000, 28);
    bytes.writeUInt16LE(2, 32);
    bytes.writeUInt16LE(16, 34);
    bytes.write('data', 36);
    bytes.writeUInt32LE(pcm.length * 2, 40);
    pcm.forEach((v, i) =>
      bytes.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * scale)) * 32767), 44 + i * 2),
    );
    c.selected = 'Ship/Hurt/' + c.key + '.wav';
    c.peak = peak * scale;
    mkdirSync(resolve(selected, 'Ship/Hurt'), { recursive: true });
    const destination = resolve(selected, c.selected);
    if (existsSync(destination) && !readFileSync(destination).equals(bytes))
      throw Error('Refuse overwrite ' + destination);
    if (!existsSync(destination)) writeFileSync(destination, bytes, { flag: 'wx' });
    mkdirSync('public/guard-audio', { recursive: true });
    copyFileSync(destination, 'public/guard-audio/' + c.key + '.wav');
  }
  mkdirSync('public/guard-audio/licenses', { recursive: true });
  for (const pack of ['kenney_impact-sounds', 'kenney_digital-audio'])
    copyFileSync(
      resolve(root, 'Extracted', pack, 'License.txt'),
      `public/guard-audio/licenses/${pack}.txt`,
    );
  const manifestPath = resolve(selected, 'preview-manifest.json'),
    manifest = JSON.parse(readFileSync(manifestPath));
  const row = manifest.mapping.find((r) => r.key === 'ship_hurt');
  row.previous = {
    source: 'Extracted/kenney_impact-sounds/Audio/impactSoft_medium_001.ogg',
    selected: 'Ship/ship_hurt.ogg',
    duration: 0.180375,
  };
  row.source = choices[0].sources.join(' + ');
  row.selected = choices[0].selected;
  row.duration = choices[0].duration;
  row.volume = 0.22;
  row.reason =
    'Mặc định LOCAL A: bụp Soft + lớp phaser xuống nhẹ, trộn/fade thành WAV 220 ms. Chưa nghe xác minh, chờ duyệt.';
  row.alternatives = choices
    .slice(1)
    .map((c) => ({
      source: 'Selected/' + c.selected,
      duration: c.duration,
      license: 'Kenney CC0; bản mix/fade',
      label: c.key + ' · ' + c.sources.join(' + '),
    }));
  row.alternatives.push({
    source: 'Selected/Ship/ship_hurt.ogg',
    duration: 0.180375,
    license: 'CC0',
    label: 'Âm cũ để đối chiếu',
  });
  row.hurtCandidates = choices;
  row.localDefault = 'ship_hurt_a';
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  const mapping = resolve(selected, 'AUDIO_MAPPING.md');
  let text = readFileSync(mapping, 'utf8');
  text = text
    .split('\n')
    .filter((l) => !l.startsWith('| ship_hurt —'))
    .join('\n');
  text +=
    '\n## Đổi ship_hurt — bản local 27/11/2026\n\nÂm game trước đây là synth `missed`; file Selected cũ `Ship/ship_hurt.ogg` chỉ dùng để nghe duyệt. Giữ nguyên file cũ và mọi nguồn. Ba WAV bên dưới là bản phối từ hai nguồn CC0, không phải đổi đuôi OGG. Chưa nghe xác minh chất âm. A là mặc định local tạm thời; không triển khai production.\n\n| Chức năng | File nguồn | File đã chọn | Thời lượng | Phát một lần/lặp | Âm lượng gợi ý | Lý do chọn | Nguồn/giấy phép |\n|---|---|---|---|---|---|---|---|\n';
  for (const [i, c] of choices.entries())
    text += `| ship_hurt ${i === 0 ? '(mặc định local)' : 'ứng viên ' + (i + 1)} | ${c.sources.join(' + ')} | ${c.selected} | ${c.duration * 1000} ms | Một lần khi HP giảm; không khiên | 22% để nghe duyệt | Phối bụp + điện tử nhẹ; fade 40 ms, peak ≤ 0,55; chưa nghe xác minh | Kenney CC0; giấy phép ở Licenses và public/guard-audio/licenses |\n`;
  text +=
    '\nGiữ gain/mute của nhóm effects trong game; mẫu có gain tương đối 0,8. Hurt phát cả HP cuối, trước/sau cue kết thúc trong cùng frame, không timer trễ. Không đổi các âm khác. Không chạy lại select-guard-audio.mjs để tránh thay bảng duyệt mới bằng bản chọn ban đầu.\n';
  writeFileSync(mapping, text);
  writeFileSync(
    'public/guard-audio/SOURCES.json',
    JSON.stringify({ default: 'ship_hurt_a', listened: false, choices }, null, 2),
  );
  console.log(JSON.stringify(choices, null, 2));
} finally {
  await browser.close();
}
