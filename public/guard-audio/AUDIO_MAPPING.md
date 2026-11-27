# Ship hurt — bản local chờ duyệt

| Vai trò | Tài nguyên | Thời lượng | Nguồn CC0 |
|---|---|---|---|
| Mặc định local A | ship_hurt_a.wav | 220 ms | Kenney impactSoft_medium_002.ogg + phaserDown2.ogg |
| So sánh B | ship_hurt_b.wav | 240 ms | Kenney impactGeneric_light_001.ogg + phaseJump3.ogg |
| So sánh C | ship_hurt_c.wav | 260 ms | Kenney impactWood_light_000.ogg + pepSound2.ogg |

Các WAV mono PCM 16-bit/48 kHz được phối/fade từ file gốc, không đổi đuôi OGG giả.
Nguồn giữ nguyên trong Sounds/Extracted, giấy phép Kenney CC0 trong licenses/.
SOURCES.json ghi đầy đủ nguồn, thời lượng và gain trộn. Chưa nghe xác minh chất âm.

`src/features/keyboard-guard/audio.js` chọn A; đi qua effects gain/mute hiện có,
gain tương đối 0,8. Chỉ event damage phát hurt một lần; shield/protection không phát.
HP cuối phát finish trước rồi hurt trong cùng frame để không cắt mất hurt.
Không thay các âm khác. Chưa push hoặc triển khai.

## Bộ hiệu ứng local đã duyệt — 27/11/2026

31 chức năng hợp lệ CC0, 22 file dùng chung; catalog tại src/features/keyboard-guard/audio-catalog.json. Không phát đồng thời cue cũ và cue mới. Alias countdown_go/ship_start, shield_block/shield_break, victory/music_results/assessment_pass và result_star được gộp vào cue hiện có của cùng sự kiện để tránh nhân đôi. Game chưa có bước đếm ngược riêng, không tự thêm countdown.

| Chức năng | Asset production-relative | Kiểu |
|---|---|---|
| music_results | /guard-audio/Music/music_results.ogg | Một lần |
| ship_start | /guard-audio/Ship/ship_start.ogg | Một lần |
| engine_normal_loop | /guard-audio/Ship/engine_normal_loop.ogg | Loop động cơ, ghép nối 80 ms trong Web Audio |
| boost_light_start | /guard-audio/Ship/boost_light_start.ogg | Một lần |
| boost_light_loop | /guard-audio/Ship/boost_light_loop.ogg | Loop động cơ, ghép nối 80 ms trong Web Audio |
| boost_heavy_start | /guard-audio/Ship/boost_heavy_start.ogg | Một lần |
| boost_heavy_loop | /guard-audio/Ship/boost_heavy_loop.ogg | Loop động cơ, ghép nối 80 ms trong Web Audio |
| ship_hurt | /guard-audio/ship_hurt_a.wav | Một lần |
| laser_shot | /guard-audio/Combat/laser_shot.ogg | Một lần |
| meteor_hit | /guard-audio/Combat/meteor_hit.ogg | Một lần |
| meteor_break_01 | /guard-audio/Combat/meteor_break_01.ogg | Một lần |
| meteor_break_02 | /guard-audio/Combat/meteor_break_02.ogg | Một lần |
| meteor_break_03 | /guard-audio/Combat/meteor_break_03.ogg | Một lần |
| energy_gain | /guard-audio/Power/energy_gain.ogg | Một lần |
| shield_activate | /guard-audio/Power/shield_activate.ogg | Một lần |
| shield_block | /guard-audio/Power/shield_block.ogg | Một lần |
| shield_break | /guard-audio/Power/shield_block.ogg | Một lần |
| low_hp | /guard-audio/Power/low_hp.ogg | Một lần |
| countdown_tick | /guard-audio/Events/countdown_tick.ogg | Một lần |
| countdown_go | /guard-audio/Ship/ship_start.ogg | Một lần |
| wave_clear | /guard-audio/Events/wave_clear.ogg | Một lần |
| wave_transition | /guard-audio/Ship/boost_light_start.ogg | Một lần |
| victory | /guard-audio/Music/music_results.ogg | Một lần |
| game_over | /guard-audio/Events/game_over.ogg | Một lần |
| result_star | /guard-audio/Power/energy_gain.ogg | Một lần |
| assessment_pass | /guard-audio/Music/music_results.ogg | Một lần |
| ui_click | /guard-audio/Events/countdown_tick.ogg | Một lần |
| ui_open | /guard-audio/UI/ui_open.ogg | Một lần |
| ui_confirm | /guard-audio/Power/energy_gain.ogg | Một lần |
| ui_pause | /guard-audio/UI/ui_pause.ogg | Một lần |
| ui_resume | /guard-audio/UI/ui_pause.ogg | Một lần |

Chưa có nhạc menu/nhạc đợt 1–3 hợp lệ: ba MP3 nguồn chưa có giấy phép. Không copy/phát MP3; game guard không chạy nhạc synth cũ. Jingle kết quả Kenney CC0 vẫn phát một lần, theo cài đặt hiệu ứng. Loop xử lý crossfade kỹ thuật, chưa tuyên bố đã nghe duyệt điểm nối trên mọi loa/thiết bị.
