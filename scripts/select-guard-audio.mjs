import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  existsSync,
  constants,
} from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
const root = resolve(process.argv[2] || 'C:/Users/boof1/Pictures/Tài Nguyên/Vũ Trụ/Sounds'),
  out = resolve(root, 'Selected');
const inventory = JSON.parse(readFileSync(resolve(out, 'AUDIO_INVENTORY.json')));
const files = inventory.files;
const source = (pack, name) => `Extracted/kenney_${pack}/Audio/${name}.ogg`;
const digital = (name) => source('digital-audio', name),
  sci = (name) => source('sci-fi-sounds', name),
  ui = (name) => source('interface-sounds', name),
  impact = (name) => source('impact-sounds', name);
const jingle = (name) => source('music-jingles', 'Pizzicato jingles/' + name);
const lookup = (name) => {
  const file = files.find((f) => f.source === name);
  if (!file?.decoded || file.duplicateOf || file.preview || file.format !== file.extension.slice(1))
    throw Error('Invalid candidate: ' + name);
  return file;
};
const mapping = [],
  copies = new Map();
const music = files.filter((f) => f.extension === '.mp3').map((f) => f.source);
function add(
  group,
  key,
  label,
  when,
  original,
  volume,
  reason,
  alternatives = [],
  reuse = null,
  loop = false,
) {
  const file = lookup(original),
    selected = reuse || `${group}/${key}${file.extension}`;
  if (copies.has(file.sha256) && copies.get(file.sha256) !== selected)
    throw Error('Use alias instead of duplicate copy: ' + key);
  copies.set(file.sha256, selected);
  const path = resolve(out, selected);
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) {
    if (!readFileSync(path).equals(readFileSync(resolve(root, original))))
      throw Error('Refuse overwrite: ' + path);
  } else copyFileSync(resolve(root, original), path, constants.COPYFILE_EXCL);
  mapping.push({
    group,
    key,
    label,
    when,
    source: original,
    selected,
    duration: file.duration,
    volume,
    reason: reason + ' Chỉ chọn theo tên/thời lượng/tín hiệu, chưa nghe xác minh.',
    license: file.license,
    author: file.author,
    loopSuggested: loop,
    loopVerified: false,
    listened: false,
    alternatives: alternatives.map((name) => {
      const f = lookup(name);
      return { source: name, duration: f.duration, license: f.license };
    }),
  });
}
const musicNote =
  'Ứng viên tạm: MP3 dài 160,47 giây, RMS khoảng −25 dBFS thấp hơn hai MP3 còn lại; không dựa riêng chữ space. Chưa xác minh không lời/phong cách/giấy phép; chưa dùng production.';
add(
  'Music',
  'music_menu',
  'Nhạc giới thiệu',
  'Giới thiệu hoặc chọn màn.',
  music[0],
  0.18,
  musicNote,
  music.slice(1),
  null,
  true,
);
for (const n of [1, 2, 3])
  add(
    'Music',
    `music_wave_${n}`,
    `Nhạc đợt ${n}`,
    `Khi chơi đợt ${n}; dùng chung nhạc menu nếu được duyệt.`,
    music[0],
    0.18,
    'Chưa có bản riêng đã nghe phù hợp cấp độ. Đề xuất dùng chung một track, không gán ba bài khác phong cách.',
    music.slice(1),
    'Music/music_menu.mp3',
    true,
  );
add(
  'Music',
  'music_results',
  'Nhạc kết quả',
  'Jingle một lần khi kết quả xuất hiện, không phải nhạc nền dài.',
  jingle('jingles_PIZZI01'),
  0.25,
  'Jingle pizzicato cùng gói CC0, khoảng 1 giây, peak thấp hơn −4 dBFS.',
  [jingle('jingles_PIZZI02')],
);
add(
  'Ship',
  'ship_start',
  'Khởi động tàu',
  'Một lần khi bắt đầu lượt.',
  digital('phaserUp1'),
  0.22,
  'Âm tăng ngắn khoảng 0,5 giây; ứng viên khởi động.',
  [digital('phaseJump3')],
);
add(
  'Ship',
  'engine_normal_loop',
  'Động cơ thường',
  'Duy trì khi đợt 1 đang chạy; dừng khi tạm dừng.',
  sci('spaceEngineSmall_001'),
  0.12,
  'Đoạn động cơ 5 giây, RMS −17,4 dBFS, thấp hơn các biến thể Small còn lại. Chưa kiểm tra điểm nối.',
  [sci('spaceEngineSmall_003')],
  null,
  true,
);
add(
  'Ship',
  'boost_light_start',
  'Bắt đầu boost nhẹ',
  'Một lần khi đợt 2 thực sự bắt đầu.',
  digital('phaseJump3'),
  0.2,
  'Đoạn chuyển pha 0,44 giây, RMS khoảng −18 dBFS.',
  [digital('phaserUp5')],
);
add(
  'Ship',
  'boost_light_loop',
  'Duy trì boost nhẹ',
  'Duy trì trong đợt 2, không phát chồng động cơ thường.',
  sci('spaceEngineSmall_003'),
  0.13,
  'Cùng họ Small với động cơ thường, 5 giây. Chưa khẳng định cảm giác nhanh hơn hoặc điểm nối.',
  [sci('spaceEngineSmall_002')],
  null,
  true,
);
add(
  'Ship',
  'boost_heavy_start',
  'Bắt đầu boost mạnh',
  'Một lần khi đợt 3 bắt đầu.',
  digital('powerUp2'),
  0.18,
  'Power-up ngắn 0,47 giây, RMS khoảng −18 dBFS.',
  [digital('phaseJump4')],
);
add(
  'Ship',
  'boost_heavy_loop',
  'Duy trì boost mạnh',
  'Duy trì trong đợt 3; thay âm loop trước.',
  sci('engineCircular_000'),
  0.1,
  'Động cơ 5 giây; tránh bộ Large có RMS cao khoảng −5 đến −8 dBFS. Cần nghe so sánh, chưa kiểm tra loop.',
  [sci('thrusterFire_003'), sci('spaceEngineSmall_002')],
  null,
  true,
);
add(
  'Ship',
  'ship_hurt',
  'Tàu mất HP',
  'Chỉ phát khi HP thực sự giảm.',
  impact('impactSoft_medium_001'),
  0.22,
  'Va chạm nhóm Soft, dài 0,18 giây; không chọn tiếng nổ nặng.',
  [impact('impactSoft_medium_000')],
);
add(
  'Combat',
  'laser_shot',
  'Một viên laser',
  'Một lần mỗi viên, theo nhịp loạt ba viên.',
  sci('laserSmall_000'),
  0.22,
  'Laser Small 0,24 giây; RMS −22 dBFS, peak −6 dBFS, chỉ số biến thiên cao tần thấp hơn các biến thể 001/002.',
  [sci('laserSmall_003'), sci('laserSmall_002')],
);
add(
  'Combat',
  'meteor_hit',
  'Đạn chạm mục tiêu',
  'Phát đầu tiên chạm mục tiêu, tránh ba âm cùng một va chạm.',
  impact('impactGeneric_light_000'),
  0.2,
  'Va chạm Light rất ngắn 0,14 giây, RMS khoảng −20 dBFS.',
  [impact('impactGeneric_light_004')],
);
for (const [n, variant] of [
  [1, '001'],
  [2, '002'],
  [3, '003'],
])
  add(
    'Combat',
    `meteor_break_0${n}`,
    `Thiên thạch vỡ ${n}`,
    'Chọn một biến thể khi mục tiêu vỡ; không phát cả ba.',
    impact(`impactGeneric_light_${variant}`),
    0.23,
    'Cùng bộ Light, dài 0,11–0,14 giây; ưu tiên ứng viên ngắn thay explosion nặng.',
    [digital(`spaceTrash${n}`)],
  );
add(
  'Power',
  'energy_gain',
  'Tăng năng lượng',
  'Một lần mỗi mục tiêu bị phá, cân nhắc không phát chồng âm vỡ.',
  ui('confirmation_001'),
  0.16,
  'Tín hiệu xác nhận 0,29 giây; âm lượng gợi ý thấp vì RMS khoảng −11 dBFS.',
  [ui('select_001')],
);
add(
  'Power',
  'shield_activate',
  'Kích hoạt khiên',
  'Khi năng lượng vừa đầy và khiên bật.',
  sci('forceField_000'),
  0.15,
  'Đúng họ Force Field, khoảng 0,95 giây; cần nghe xác minh tránh ngân quá dài.',
  [sci('forceField_001')],
);
add(
  'Power',
  'shield_block',
  'Khiên chặn đòn',
  'Một lần khi khiên tiêu hao.',
  impact('impactSoft_medium_000'),
  0.22,
  'Va chạm Soft 0,12 giây, phản hồi ngắn.',
  [impact('impactSoft_medium_002')],
);
add(
  'Power',
  'shield_break',
  'Khiên hết',
  'Chung âm shield_block cho cùng một lần tiêu hao; không phát thêm lần thứ hai.',
  impact('impactSoft_medium_000'),
  0.22,
  'Dùng chung shield_block để không nhân đôi âm cho một va chạm.',
  [],
  'Power/shield_block.ogg',
);
add(
  'Power',
  'low_hp',
  'Còn một HP',
  'Cảnh báo một lần khi chuyển xuống 1 HP.',
  ui('error_004'),
  0.18,
  'Tín hiệu Error ngắn 0,1 giây; chỉ số biến thiên cao tần thấp hơn Error 001–003.',
  [digital('lowDown')],
);
add(
  'Events',
  'countdown_tick',
  'Nhịp đếm',
  'Mỗi nhịp, chỉ khi màn có đếm ngược.',
  ui('click_001'),
  0.22,
  'Click ngắn 0,1 giây, RMS −26 dBFS; chưa thêm đếm ngược vào gameplay.',
);
add(
  'Events',
  'countdown_go',
  'Bắt đầu',
  'Một lần lúc kết thúc đếm ngược; dùng thay ship_start nếu cùng thời điểm.',
  digital('phaserUp1'),
  0.22,
  'Dùng chung khởi động tàu, tránh phát hai lần cùng một sự kiện.',
  [],
  'Ship/ship_start.ogg',
);
add(
  'Events',
  'wave_clear',
  'Xong một đợt',
  'Một lần khi hoàn tất đợt.',
  jingle('jingles_PIZZI00'),
  0.25,
  'Cùng họ Pizzicato với kết quả, dài 0,49 giây.',
  [jingle('jingles_PIZZI04')],
);
add(
  'Events',
  'wave_transition',
  'Chuyển đợt',
  'Khi hiện chuẩn bị đợt tiếp theo, trước âm boost.',
  digital('phaseJump3'),
  0.18,
  'Dùng chung chuyển pha; tránh phát thêm khi boost_light_start đã phát.',
  [],
  'Ship/boost_light_start.ogg',
);
add(
  'Events',
  'victory',
  'Thắng lượt',
  'Một lần khi thắng được xác nhận.',
  jingle('jingles_PIZZI01'),
  0.25,
  'Dùng chung music_results, chỉ phát một cue kết quả.',
  [],
  'Music/music_results.ogg',
);
add(
  'Events',
  'game_over',
  'Hết máu',
  'Một lần khi lượt chuyển thua.',
  digital('phaserDown2'),
  0.22,
  'Âm hạ ngắn 0,31 giây, RMS −18,5 dBFS; chưa xác minh sắc thái.',
  [digital('lowDown')],
);
add(
  'Events',
  'result_star',
  'Hiện sao thử nghiệm',
  'Một lần khi hiển thị sao; không phát chồng jingle kết quả.',
  ui('confirmation_001'),
  0.16,
  'Dùng chung xác nhận năng lượng; không tạo sao thưởng thực.',
  [],
  'Power/energy_gain.ogg',
);
add(
  'Events',
  'assessment_pass',
  'Hoàn thành tốt bài kiểm tra',
  'Chỉ sau backend xác nhận kết quả, một lần.',
  jingle('jingles_PIZZI01'),
  0.25,
  'Dùng chung victory/music_results, không phát thêm nếu cue kết quả đã phát.',
  [],
  'Music/music_results.ogg',
);
add(
  'UI',
  'ui_click',
  'Bấm nút',
  'Nút giao diện thông thường.',
  ui('click_001'),
  0.22,
  'Dùng chung countdown_tick, không sao chép thêm.',
  [],
  'Events/countdown_tick.ogg',
);
add(
  'UI',
  'ui_open',
  'Mở Settings',
  'Khi mở bảng cấu hình.',
  digital('phaserUp5'),
  0.18,
  'Âm tăng 0,31 giây; RMS −19,7 dBFS. Không chọn Open 001 có chỉ số biến thiên cao tần lớn.',
  [ui('select_001')],
);
add(
  'UI',
  'ui_confirm',
  'Lưu thành công',
  'Sau khi lưu được xác nhận.',
  ui('confirmation_001'),
  0.16,
  'Dùng chung âm xác nhận đã có.',
  [ui('confirmation_002')],
  'Power/energy_gain.ogg',
);
add(
  'UI',
  'ui_pause',
  'Tạm dừng',
  'Khi chuyển sang tạm dừng.',
  digital('pepSound2'),
  0.18,
  'Tín hiệu ngắn 0,55 giây, chỉ số biến thiên cao tần thấp.',
  [ui('select_001')],
);
add(
  'UI',
  'ui_resume',
  'Tiếp tục',
  'Một lần khi tiếp tục, không phát âm khởi động lại.',
  digital('pepSound2'),
  0.18,
  'Dùng chung ui_pause để tiết kiệm file; cần nghe duyệt sự phân biệt thao tác.',
  [],
  'UI/ui_pause.ogg',
);
for (const archive of inventory.archives) {
  const pack = archive.source.slice(0, -4),
    original = resolve(root, 'Extracted', pack, 'License.txt'),
    destination = resolve(out, 'Licenses', pack, 'License.txt');
  mkdirSync(dirname(destination), { recursive: true });
  if (!existsSync(destination)) copyFileSync(original, destination, constants.COPYFILE_EXCL);
}
const manifest = { listened: false, loopVerified: false, productionReady: false, mapping };
writeFileSync(resolve(out, 'preview-manifest.json'), JSON.stringify(manifest, null, 2));
const escape = (value) =>
  String(value ?? '')
    .replaceAll('|', '\\|')
    .replaceAll('\n', ' ');
const lines = [
  '# Vệ binh bàn phím — bộ âm thanh chờ nghe duyệt',
  '',
  '**Chưa nghe xác minh bất kỳ file nào.** Đã giải mã bằng Chrome Web Audio, đo thời lượng/peak/RMS và kiểm tra SHA-256 của file + PCM. Metadata không chứng minh âm phù hợp trẻ em, không lời hoặc loop liền mạch.',
  '',
  `Kiểm kê ${files.length} audio: ${files.filter((f) => f.decoded).length} giải mã thành công, ${files.filter((f) => f.duplicateOf).length} bản trùng bị loại khỏi lựa chọn, ${files.filter((f) => f.preview).length} Preview tổng hợp không dùng làm cue. Chọn ${copies.size} file duy nhất cho ${mapping.length} chức năng bằng tham chiếu dùng chung. Không chuyển mã hoặc sửa bản gốc.`,
  '',
  'Ba MP3 không có giấy phép/tác giả được xác minh trong thư mục. File Music/music_menu.mp3 chỉ là ứng viên local, chưa được duyệt để đưa production. Các gói Kenney ghi CC0 trong License.txt; bản sao giấy phép giữ nguyên ở Licenses/<tên gói>/License.txt.',
  '',
  '## Những phần chưa chốt',
  '',
  '- Chưa có bản nhạc đợt 2/3 riêng đã nghe xác minh tăng cao trào: đề xuất dùng chung music_menu sau duyệt, không đổi sang bài khác chỉ vì tên file.',
  '- Chưa có bất kỳ loop nào được duyệt điểm nối. Các tên *_loop chỉ là vai trò dự kiến; nút lặp trên trang chỉ phục vụ nghe kiểm tra.',
  '- Chưa xác minh lời hát, độ chói hoặc cảm xúc thắng/thua bằng nghe thực tế. Các âm lượng dưới đây là mức bắt đầu thấp để nghe duyệt, không phải chuẩn hóa loudness/LUFS.',
  '- Nếu dùng chung cùng file cho shield_block/break hoặc victory/results/assessment_pass, chỉ phát một cue cho một sự kiện, không nhân bản âm.',
  '',
  '## Bảng ánh xạ',
  '',
  '| Chức năng | File nguồn | File đã chọn | Thời lượng | Phát một lần/lặp | Âm lượng gợi ý | Lý do chọn | Nguồn/giấy phép |',
  '|---|---|---|---:|---|---:|---|---|',
];
for (const row of mapping)
  lines.push(
    '| ' +
      [
        row.key + ' — ' + row.label,
        row.source,
        row.selected,
        row.duration.toFixed(3) + ' s',
        row.loopSuggested ? 'Đề xuất lặp; CHƯA kiểm tra nối' : 'Một lần',
        Math.round(row.volume * 100) + '%',
        row.reason,
        row.license,
      ]
        .map(escape)
        .join(' | ') +
      ' |',
  );
lines.push(
  '',
  '## Nghe duyệt local',
  '',
  'Tại thư mục dự án chạy `node scripts/guard-audio-preview.mjs`, mở http://127.0.0.1:4212/. Trang không tự phát, dừng âm trước khi phát âm khác; có các ứng viên so sánh và toàn bộ kho nguồn. Không mount App hoặc gọi API game.',
  '',
  '## Hồ sơ',
  '',
  '- AUDIO_INVENTORY.json: mọi file âm thanh, định dạng thực tế, thời lượng, lỗi/trùng, mã băm, giấy phép và tác giả.',
  '- AUDIO_INVENTORY.csv: bảng kiểm kê đầy đủ, dễ mở trong bảng tính.',
  '- preview-manifest.json: dữ liệu cho trang duyệt; productionReady=false, listened=false, loopVerified=false.',
  '',
);
writeFileSync(resolve(out, 'AUDIO_MAPPING.md'), lines.join('\n'));
const csv = (row) => row.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(',');
writeFileSync(
  resolve(out, 'AUDIO_INVENTORY.csv'),
  '\ufeff' +
    [
      csv([
        'File nguồn',
        'Định dạng thực',
        'Giây',
        'Giải mã',
        'Trùng với',
        'Preview',
        'Peak dBFS',
        'RMS dBFS',
        'Giấy phép',
        'Tác giả',
      ]),
      ...files.map((f) =>
        csv([
          f.source,
          f.format,
          f.duration.toFixed(6),
          f.decoded,
          f.duplicateOf,
          f.preview,
          f.peakDb.toFixed(3),
          f.rmsDb.toFixed(3),
          f.license,
          f.author,
        ]),
      ),
    ].join('\r\n'),
);
for (const f of files)
  if (
    createHash('sha256')
      .update(readFileSync(resolve(root, f.source)))
      .digest('hex') !== f.sha256
  )
    throw Error('Source modified: ' + f.source);
for (const f of inventory.archives)
  if (
    createHash('sha256')
      .update(readFileSync(resolve(root, f.source)))
      .digest('hex') !== f.sha256
  )
    throw Error('Archive modified: ' + f.source);
console.log(
  JSON.stringify({
    files: files.length,
    selectedUnique: copies.size,
    functions: mapping.length,
    listened: false,
    verifiedLoops: 0,
    sourceHashesUnchanged: true,
  }),
);
