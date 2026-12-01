# Zunimo — chuẩn giao diện dùng chung

## 1. Nguồn chuẩn và mức xác minh

[Figma Zunimo · Lớp học & Luyện gõ](https://www.figma.com/design/DOldfpt6VKk7O77fkXM1QN) là nguồn tham chiếu thiết kế chung. Giữ font hiện tại, định danh kỹ thuật và luật backend. Mọi đường dẫn code dưới đây tính từ gốc repository.

- **F — Figma đã xác minh trước đây:** giá trị đã ghi thành công vào file và/hoặc đối chiếu qua ảnh trả về trong phiên dựng ngày **19/11/2026**. Đây là bằng chứng lịch sử, không xác nhận file hiện tại chưa đổi.
- **W — Website đã đọc:** giá trị/hành vi đang có trong token, component, CSS; không tự gắn nhãn Figma.
- **K — Kế thừa/đề xuất:** cách triển khai cho khoảng trống thiết kế, chờ đối chiếu Figma trước khi coi là số đã chốt.
- **S — Ảnh Sources đã mở:** 33 ảnh `Ảnh chụp màn hình 2026-11-20 073506.png` đến `073721.png` trong `C:/Users/boof1/Documents/Codex/Sources`, đã xem từng ảnh ngày 20/11/2026. Đây là thư mục tham khảo, repository vẫn là Viethung1311/Tipys. Với bộ nút, S và yêu cầu mới của chủ dự án ưu tiên hơn các chi tiết F/W cũ; không tự coi ảnh chụp là dữ liệu Figma mới nhất.

**Giới hạn ngày 20/11/2026:** đọc lại metadata bị chặn bởi hạn mức MCP Starter/View; chưa đọc lại từng màn, component, trạng thái hoặc ảnh mới. Lần cập nhật này không suy ra dữ liệu thiết kế mới. Để xác minh mới nhất cần hạn mức được làm mới, Professional với Full seat, hoặc bản xuất thông số/component và ảnh tương ứng do chủ dự án cung cấp.

| Đối tượng F               | Nguồn trong file                                                           | Bằng chứng hiện có                                                 |
| ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Nền tảng/component        | Trang `0:1`, Tham khảo + Thành phần                                        | Đã tạo biến màu/spacing/radius và variants; chưa audit lại toàn bộ |
| Tổng quan máy tính        | [7:185](https://www.figma.com/design/DOldfpt6VKk7O77fkXM1QN?node-id=7-185) | 1440 × 900, đã xem ảnh                                             |
| Tổng quan điện thoại      | [7:348](https://www.figma.com/design/DOldfpt6VKk7O77fkXM1QN?node-id=7-348) | 390 × 844, đã xem ảnh                                              |
| Hộp thoại sao/loại        | [5:77](https://www.figma.com/design/DOldfpt6VKk7O77fkXM1QN?node-id=5-77)   | Đã xem Gift, Deduct, DeductError, Remove, RemoveReady              |
| Màn còn lại               | Trang Máy tính `2:2`                                                       | Đã tạo 33 frame, có ID/kích thước trả về; chưa xem ảnh từng frame  |
| Mobile chi tiết/prototype | Trang Điện thoại `2:3`                                                     | Mới có tổng quan; các màn chi tiết và prototype chưa hoàn tất      |

Không coi file đang hoàn thiện là đã nghiệm thu. Trước khi triển khai phải đọc đúng node/trạng thái. Ảnh chụp gốc chỉ là tham khảo; UI dùng text, shape, component/Auto Layout; avatar/nền/minh họa là ảnh riêng. Tên/lớp/điểm/URL minh họa không quyết định dữ liệu, host hoặc API thật.

## 2. Định hướng

- Sáng, nhiều màu nhưng thống nhất; khung nội dung lớn, rõ, có khoảng thở, dễ nhìn với học sinh từ lớp 1. Ưu tiên đọc/hiểu trước trang trí.
- Nền kem bao quanh khung trắng, chữ nâu đậm, viền nhẹ; màu nhấn theo chức năng. Không tạo bảng màu riêng mỗi trang hoặc đặt quá nhiều màu bão hòa cạnh nhau.
- Một hành động chính mỗi vùng. Nhãn ngắn, cụ thể: Vào học, Chơi, Bắt đầu, Tiếp tục, Gửi bài, Quay lại, Làm lại. Kiểm tra tự lưu, không thêm Nộp bài.
- Phân cấp bằng cỡ/độ đậm/khoảng cách; trạng thái có chữ hoặc icon, không chỉ màu. Không cắt dấu hoặc thu nhỏ chữ để nhét khung.
- Áp dụng qua token/component chung theo phạm vi được giao; cập nhật tài liệu không cho phép tự đổi hàng loạt màn.

## 3. Màu sắc

### Bảng màu F và ánh xạ W

Các màu đã được tạo trong collection **Zunimo · Giao diện**, alias sang **Zunimo · Primitives**, chưa đọc lại sau thay đổi bên ngoài. ID màu `VariableID:3:25` đến `VariableID:3:37` theo thứ tự bảng.

| Vai trò     | Biến F             | Mã màu F  | Token W / tình trạng                               |
| ----------- | ------------------ | --------- | -------------------------------------------------- |
| Nền trang   | `color/surface`    | `#FFFAF2` | `--tipy-surface`, khớp                             |
| Nền khung   | `color/white`      | `#FFFFFF` | `--tipy-surface-raised`, `--tipy-on-action`, đã có |
| Chữ chính   | `color/ink`        | `#402B20` | `--tipy-text`, khớp                                |
| Chữ phụ     | `color/muted`      | `#655548` | `--tipy-text-muted`, `--tipy-disabled-text`, đã có |
| Viền        | `color/border`     | `#D8CBBD` | `--tipy-border`, khớp                              |
| Cam chính   | `color/orange`     | `#C84C00` | `--tipy-learn`, khớp                               |
| Cam nhạt    | `color/orangeSoft` | `#FFF0DF` | `--tipy-learn-soft`, khớp                          |
| Xanh ngọc   | `color/teal`       | `#007F6A` | `--tipy-play`, khớp                                |
| Xanh nhạt   | `color/tealSoft`   | `#E4F4EF` | `--tipy-play-soft`, khớp                           |
| Lỗi/xóa     | `color/danger`     | `#B42318` | `--tipy-danger`, khớp                              |
| Nền lỗi/xóa | `color/dangerSoft` | `#FFF0ED` | `--tipy-danger-soft`, khớp                         |
| Disabled    | `color/disabled`   | `#E8E0D5` | `--tipy-disabled`, khớp                            |
| Sao/bục     | `color/gold`       | `#FFD767` | `--tipy-gold`, đã đồng bộ                          |

### Phân vai và kết hợp

- **F:** khung trắng; Primary cam/chữ trắng, Play xanh/chữ trắng; Secondary trắng/chữ tối/viền cam; chọn dùng xanh nhạt; nguy hiểm dùng đỏ nhạt/viền đỏ. Disabled nền disabled/chữ phụ, không làm mờ cả cụm bằng opacity.
- **F:** thân bục vàng, số sao xanh; tên/thứ hạng có chữ/số. Thông báo chưa đọc xanh nhạt, đã đọc trắng.
- **K:** Lớp học có thể dùng xanh nhạt để nhóm trạng thái/chọn; Tin nhắn dùng cam nhạt và cam cho Gửi bài; Kiểm tra dùng xanh cho Bắt đầu/Tiếp tục; Thông báo dùng nền sáng/icon loại sự kiện; Sao dùng vàng. Đây là phân vai kế thừa từ bảng màu, không xác nhận mỗi tab F đã có palette riêng.
- Mỗi vùng có một màu nhấn chính cùng màu trạng thái cần thiết. Đỏ chỉ lỗi/xóa/loại nguy hiểm, không trang trí tab Kiểm tra hoặc nút Trừ sao thông thường. Trên vàng dùng chữ tối, không chữ trắng.
- **W/K:** giữ tương phản chữ thường tối thiểu 4,5:1 và focus rõ. Không tăng sáng bằng filter làm mất tương phản. Kiểm tra từng cặp màu/icon thật, không tự coi mockup đã đạt.

### Màu W chưa xác minh trong F

Focus `#2448A6`; gradient cam cuối/đế `#BC4100/#8C3100`; gradient xanh cuối/đế `#00735F/#005344`; disabled-base `#C9BDAE` là giá trị W. Giữ tương thích tới khi đồng bộ primitive, không buộc thêm gradient/đế nổi vào mọi mẫu F.

### 3.1. Bộ nút theo ảnh Sources — bản duyệt local ngày 20/11/2026

**Đã xem đủ 33 ảnh S:** tổng quan/chọn lớp `073506/073511/073515`; học sinh/cộng/trừ/lỗi/loại `073521/073524/073529/073535/073538/073541`; thành công `073546/073550`; bài đăng/form `073554/073603/073606`; kiểm tra giáo viên `073609/073613`; học sinh `073616`; thông báo/trống `073620/073627/073632`; luyện tập/kiểm tra gõ `073635/073638/073642/073645`; tạm dừng/lưu/lỗi `073650/073653/073656`; kết quả `073702/073707/073711/073714`; soạn/xóa bài `073718/073721`. Mỗi mã là phần giờ trong tên file nguồn đầy đủ trên.

**Màu S đã đối chiếu bằng pixel raster:** `#C84C00` trong ảnh cộng sao, `#007F6A` trong nút bắt đầu, `#E4F4EF` ở thông báo/chọn, `#FFF0ED` ở xóa, `#E8E0D5` ở disabled, nền `#FFFFFF/#FFFAF2`, chữ nâu `#402B20` khớp token hiện có. Đỏ `#B42318`, nền cam nhạt `#FFF0DF`, màu đế/hover/focus tiếp tục kế thừa W; không tuyên bố tất cả là pixel đã đo mới. Viền xanh chọn layer `#0C8CE9`, đường chấm và nhãn số màn trên ảnh là giao diện biên tập, không đưa vào website. Mảng nâu tối của ảnh dialog không phải nền trang chế độ tối.

| Nhóm hành động                      | `TipyButton variant`               | Mẫu trực quan / nguồn S                                         | Áp dụng                                                                                |
| ----------------------------------- | ---------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Vào học, lưu, gửi, thử lại, làm lại | `learn` mặc định                   | Cam/chữ trắng; `073603/073606/073656/073711/073718`             | CTA chủ đạo, đăng nhập, lưu nhân vật/cấu hình, xuất bản                                |
| Chơi, bắt đầu, tiếp tục             | `play`                             | Xanh ngọc/chữ trắng; `073616/073650`                            | Kho game, bắt đầu/tiếp tục luyện tập và tạm dừng                                       |
| Kiểm tra                            | `assessment`                       | Cùng xanh ngọc; `073616`                                        | Nút làm bài; soạn/giao đề vẫn cam theo `073718`                                        |
| Tin nhắn                            | `message`                          | S dùng trắng/viền và cam cho Gửi bài, chọn xanh nhạt ở `073603` | K bổ sung tint cam nhạt cho điểm vào khu tin nhắn; không gọi tint này là phép đo nút S |
| Thông báo                           | `notification`                     | Xanh nhạt/chữ xanh, `073620`                                    | Điểm vào thông báo; chuông tròn cùng bảng màu                                          |
| Cộng sao                            | `reward`                           | Cam và icon sao, `073521/073524`                                | Menu học sinh và xác nhận tặng sao                                                     |
| Trừ sao                             | `deduct`                           | Trắng/chữ tối/viền cam, `073529/073535`                         | Điều chỉnh sao, không dùng đỏ nguy hiểm cho phép trừ hợp lệ                            |
| Quay lại, hủy, thao tác phụ         | `back` hoặc `emphasis="secondary"` | Trắng/viền cam; `073635/073650/073711`                          | Điều hướng và hủy; secondary theo màu vai trò được chỉ định                            |
| Xóa, loại, reset nguy hiểm          | `danger`                           | Nền đỏ nhạt/viền và chữ đỏ; `073541/073721`                     | Giữ đầy đủ xác nhận và khóa gửi đang có                                                |

**Kích thước và chiều sâu W/K:** giữ font TIPY Nunito; mặc định cao 56/chữ 18/weight 800/icon 20/stroke 2, `size="compact"` cao 48/chữ 16. `iconOnly` là nút 48 × 48 với nhãn chữ ẩn truy cập hoặc `aria-label`, không bỏ tên hành động. Nút không còn min-width 156 cứng; tự rộng theo nội dung, tên dài xuống dòng, hàng nút flex-wrap và gap tối thiểu 12. Radius nút 24, tab/input/icon 14, phím 8. Không lấy chiều cao ảnh chụp đã thu nhỏ làm số đo CSS.

S thể hiện nút gần phẳng/viền mảnh; hover, focus và bóng nhấn không có đủ trạng thái trong ảnh. Bộ nút kế thừa W với đế nhẹ **3 px**, nhấn dịch **2 px**, đế còn **1 px**, viền **1 px**, transition **120 ms**; đây là giá trị triển khai, không phải số đo S. Token tương ứng: `--tipy-button-height`, `--tipy-button-font-size`, `--tipy-button-icon-size`, `--tipy-button-radius`, `--tipy-button-depth`, `--tipy-button-travel`, `--tipy-button-pressed-depth`, `--tipy-button-border-width`, `--tipy-button-compact-height`, `--tipy-button-compact-size`, `--tipy-button-tab-radius`, `--tipy-button-shadow`. Màu nằm ở `--tipy-learn*`, `--tipy-play*`, `--tipy-danger*`, `--tipy-border`, `--tipy-disabled*` và `--tipy-focus`.

**Trạng thái:** hover dùng sắc độ vai trò/nền nhạt, không filter; pressed lún nhẹ; focus-visible outline 3/offset 4; disabled nền xám, chữ rõ, không dịch chuyển hoặc gọi callback; loading khóa nút, `aria-busy`, icon Hourglass và chữ xử lý. Icon-only vẫn có tên đọc. Không animation lặp trên nút, reduced motion tắt transition.

**Điều khiển chuyên dụng:** native tab/pagination/preset giữ callback, type, `aria-current/pressed`; chọn dùng xanh nhạt, bình thường trắng/viền trung tính. Switch giữ role/aria và bật xanh/tắt trung tính, X giữ vùng bấm 48. Phím dùng trắng/chữ tối, gợi ý xanh nhạt, đang nhấn xanh đậm/chữ trắng, disabled xám; chỉ chuẩn hóa màu/chữ/viền, không thay cơ chế IME/touch hoặc hình học responsive. Nút chọn file được tạo kiểu bằng `::file-selector-button`, không thêm button submit hoặc upload lúc chọn. Giữ các quy tắc kích thước riêng của Từ vựng.

**Nguồn code:** `src/components/TipyButton.jsx`, `src/styles/tipy-button.css` và `src/styles/tipy-controls.css` nhập qua `tipy-ui.css`. Màu và trạng thái keyboard/native cũ trùng lặp đã gỡ tại nguồn tương ứng; CSS hình học và kiểu riêng vẫn còn nơi dùng được giữ. Không tự suy `variant` từ text lúc chạy. `ActionMenu` nhận variant của từng item; giữ native menuitem, focus, Esc và callback.

**Trang duyệt:** chạy `npm run dev -- --host 127.0.0.1 --port 4207`, mở `http://127.0.0.1:4207/dev/buttons`; có liên kết Thử bộ nút ở footer development. Route lazy chỉ tồn tại khi `import.meta.env.DEV`; không mount App/auth/cache hoặc gọi API. Nút, tab, switch, keyboard và form chỉ dùng state/object URL, timer được dọn khi rời trang. Mẫu có bình thường/hover/pressed/focus/loading/disabled, nút dài, cỡ gọn/icon và chọn ảnh/Enter. Kiểm tra `scripts/check-button-preview.mjs` xác nhận 0 request nghiệp vụ. Sau bàn giao local, chủ dự án đã yêu cầu đẩy GitHub/Vercel/Supabase ngày 20/11/2026; cho phép triển khai bộ nút, còn trang duyệt vẫn chỉ ở development. Đợt này không thay API/schema, không cần migration.

`vite.config.js` bỏ qua `graphify-out` và `test-results` khi theo dõi thay đổi development, để cập nhật HTML đồ thị/báo cáo không làm tải lại trang và mất bản đang thử. Kiểm tra trang duyệt có tạo HTML thử ở hai thư mục khi form đang có nội dung/ảnh rồi xác nhận state được giữ. Quy tắc này không đổi build production hoặc cơ chế tải/lưu backend.

### Vệ binh bàn phím — bố cục và bản dev

**K/W, 20/11/2026:** `/dev/keyboard-guard` dùng phác thảo và ảnh Vũ Trụ của chủ dự án,
không phải màn Figma đã đo. Feature ở `src/features/keyboard-guard`; dùng `TipyButton`,
`PlaySurface`, `Modal`, `AudioSettings` và `CompletionScreen` có sẵn.
Bố cục bản thử mới: trái trống và có Thoát, giữa là chiến đấu dọc theo tọa độ
480×800 co giãn cùng tỷ lệ, phải là điểm/avatar/tên/màn. HP và năng lượng bằng sprite
ở góc trên bên phải trong chiến đấu: cụm rộng 30% (giảm 25% so với bản 40%),
cách mép trong 12 px, HP trên/năng lượng dưới và thu khoảng trống ảnh bằng margin
âm 6%. Thiên thạch sinh ngoài mép trên theo bán kính ảnh, dải vào tránh cụm trạng
thái; vận tốc cũ giữ nguyên nên đường bay mới dài hơn. Mobile dọc chuyển thông tin thành vùng phụ
bên dưới; mobile ngang chuyển điều khiển sang vùng phải để giữ chiều cao chiến đấu.
Nhãn từ vựng là DOM riêng dưới đá, luôn thẳng và tương phản cao. Đã bỏ hàng phím/nút mắt; ô nhập native ở trên tàu, hỗ trợ Backspace/composition. Dùng
visual viewport, không đổi hình học bàn phím của game khác. Nền vũ trụ, 5 máu,
5 năng lượng, khiên một va chạm, loạt ba viên và nổ bốn ảnh thuộc feature này;
không cấp sao tài khoản. Chế độ ít chuyển động giữ nền tĩnh; reduced motion bỏ nhấp nháy trang trí.
Cấu hình, giới hạn đối tượng và ảnh nguồn tại `src/features/keyboard-guard/README.md`.
Avatar/tên local là minh họa cấu hình, không phải tài khoản đã xác minh. Bộ ảnh mới
20/11/2026 được ánh xạ rõ trong `src/features/keyboard-guard/art.js`: HP/năng lượng
768×320 giữ khung cố định/pixelated; nền `space_01..04` dịch tuần hoàn, không cộng
hai lần tốc độ; tàu `flight_01..06` neo thân chung và chạy 11 fps bằng game clock.
Khiên phủ vòng ngoài, không thay tàu bay bằng ảnh tàu tĩnh. Khi trình duyệt báo
reduced motion, màn giới thiệu giải thích và có hai lựa chọn rõ: Chơi có hiệu ứng bay
(chủ động bật nền/tàu) hoặc Chơi ít chuyển động (nền/tàu tĩnh). Tạm dừng cho bật/tắt
bay mà không dựng lại engine; nhấp nháy/quay trang trí vẫn theo reduced motion.
Nền mặc định 50 đơn vị thiết kế/giây, tàu 11 fps. Nút Chơi chờ ảnh tải và giải mã xong. Bản dev không ghi backend; bản online và cấu hình dùng chung được mô tả ở mục phát hành bên dưới.

Bản local 21/11/2026 dùng 23 từ ngắn có dấu từ `keyboard-quest/content.js` qua
`keyboard-guard/words.js`, không đổi thư viện hoặc điều kiện mở khóa. Khóa mục tiêu
theo phần đầu từ/gần tàu, chỉ bắn khi hoàn chỉnh đúng dấu; nháp IME không bắn.
Tàu/đá mặc định 80%, chữ độc lập, nhịp sinh giãn để tránh chồng nhãn. Công cụ trong Admin → Tốc độ & độ khó chỉ mount cho Admin; bản online lưu cấu hình chung tại backend, bản dev riêng dùng localStorage theo origin. Bánh răng trong lượt chơi chỉ hiện khi bootstrap xác minh Admin,
mở bảng sẽ tạm dừng. Màn 1/2/3 có tốc độ cơ sở 0,5×–2×; mỗi màn có 3 đợt, mỗi đợt có hệ số tốc độ,
tổng mục tiêu, giới hạn đồng thời, khoảng sinh và FPS riêng. Mặc định đợt 1/2/3:
1×/1,25×/1,6×, mỗi đợt 5 mục tiêu, tối đa 3, khoảng 4,5 giây, 11 FPS.
Hoạt ảnh theo đợt thật: flight → boost → boost_vfx; bộ cuối đã gồm cả tàu.
Đợt nghỉ giữ bộ cũ, đầu đợt mới chuyển tốc smoothstep 0,5 giây. Tốc độ hiệu dụng
là tốc độ màn × hệ số đợt, dùng chung cho thiên thạch/nền/sao phụ; không nhân nhịp
sprite, số lượng hay khoảng sinh. Nền cơ sở mặc định 50 px/giây, cuộn liên tục.
Hurt 3 khung/0,3 giây chỉ khi HP giảm, ưu tiên tạm thời rồi về bộ của đợt hiện tại.
Khiên không chạy hurt; điểm neo riêng từng bộ giữ thân/mũi/đầu súng, collider không
đổi theo lửa/hào quang. Cả 45 ảnh được giải mã trước Chơi, pause đóng băng đồng hồ.
Lưu/khôi phục theo màn được chọn (cả 3 đợt); kích thước dùng chung; lượt mới chụp
cấu hình. Schema local v3 nâng v1/v2 trong bộ nhớ; tổng cũ dưới 3 nâng lên 3 để mỗi
đợt có mục tiêu. Chi tiết quyền, giới hạn và tình trạng thiếu API đăng nhập local
ở README feature. Đây là bản thử theo tài nguyên/chỉ dẫn chủ dự án, không số đo Figma mới.

## 4. Chữ và biểu tượng

### Font — giữ nguyên website

**W, bắt buộc giữ:** `--tipy-font-family: 'TIPY Nunito', 'Segoe UI', Arial, sans-serif`. Font local khai báo trong `src/styles/tipy-font.css`, weight 400–900, đủ Latin/Latin mở rộng/Vietnamese và giấy phép OFL cạnh font. F dùng Nunito; không đổi tên CSS, tải font khác hoặc thay font toàn website.

| Cấp                   | Giá trị F đã ghi nhận                                                           | Phạm vi / giới hạn                                      |
| --------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Tiêu đề trang/khu vực | Desktop 28–32 px, ExtraBold/Black (800/900); tiêu đề tổng quan mobile 26 px/800 | Không lấy chữ bìa thư viện làm h1 toàn site             |
| Tiêu đề panel/dialog  | 22–28 px/800                                                                    | Mobile chi tiết còn thiếu: K đề xuất 22–24 px           |
| Tên ngắn / tên đầy đủ | 18 px/700; thông tin học sinh 20–22 px/700–800                                  | Tên đầy đủ được xuống dòng, không rút ngắn để định danh |
| Nội dung đọc          | 18–20 px/400; nhãn nhấn 18 px/700                                               | Ngắn, đủ lớn cho trẻ                                    |
| Nhãn/thông tin phụ    | 16 px/400 hoặc 700; lỗi/chú thích 14 px/400                                     | 14 px không làm nội dung hướng dẫn chính                |
| Nút/tab               | Nút thư viện 18 px/800, nút thẻ giáo viên 16 px/800; tab 18 px/700              | Không lấy cỡ quản trị làm CTA học sinh                  |
| Kết quả desktop       | Điểm 56 px/900, trạng thái 48 px/900, nhiều phần 36 px/900                      | Đã dựng, chưa xem từng ảnh; mobile chưa đủ F            |
| Đề gõ desktop         | 52 px/800                                                                       | Không áp cứng vào câu dài/điện thoại                    |

**Giãn dòng:** chưa có số line-height/letter-spacing F được đọc/đo riêng. Kế thừa **W**: nội dung 1,6 (một số đoạn 1,65), tiêu đề 1,35, nút 1,4, letter-spacing tiêu đề 0. Đây là fallback, không gắn nhãn “đo từ Figma”. Kiểm tra chiều cao khung sau khi đối chiếu mới.

**Tiếng Việt:** giữ Unicode/dấu, xuống dòng theo từ; chỉ break từ/URL dài để chống tràn. Không ép tên bài/tên người một dòng hoặc cố định chiều cao làm cắt dấu. Giữ ngắt dòng do người soạn nhập, không viết hoa đoạn dài hoặc sửa dữ liệu người dùng để đổi thương hiệu.

**Icon:** SVG Lucide có sẵn, không emoji thay thao tác. F đã nhập SVG stroke 2, icon thường 24 px/trong nút khoảng 20. W TipyButton đã đồng bộ icon 20 px/stroke 2; Từ vựng giữ icon 30 px/stroke 2,4 theo yêu cầu riêng. Icon trang trí `aria-hidden`; icon-only như X cần tên truy cập.

## 5. Khung, khoảng cách và responsive

### Số liệu F đã ghi nhận

| Mẫu                    | Giá trị F                                                         |
| ---------------------- | ----------------------------------------------------------------- |
| Desktop                | 1440 × 900, padding ngoài 32, gap chính 24; rộng hữu dụng 1376 px |
| Mobile tổng quan       | 390 × 844, padding ngoài 16, gap 12; rộng hữu dụng 358 px         |
| Panel                  | Nền trắng, padding 24, radius 24, viền border 1 px                |
| Panel tổng quan mobile | Padding 12 ở thành viên/bục, radius 24                            |
| Spacing                | 4, 8, 12, 16, 24, 32 px, khớp token W space 1–6                   |
| Radius                 | Panel/nút 24, ô nhập/bộ chọn 14, phím 8, thanh cuộn 4 px          |
| Màn chi tiết desktop   | Thanh trái 184, gap tới nội dung 24 px                            |
| Tổng quan desktop      | Bảng phải 420 px, thành viên lấy phần còn lại                     |

Chưa có số bóng F được đọc/đo riêng. **W/K:** panel hiện `0 6px 20px #402B200A`; bộ nút local mới dùng đế 3, nhấn lún 2/đế còn 1 px, transition 120 ms theo mục 3.1. Không gắn nhãn F/S hoặc thêm bóng nặng cho mọi khung.

### Bố cục

- F là frame tham chiếu, không phải kích thước viewport cố định trong CSS. Dùng Auto Layout/flex/grid và token; khung co ngang có `min-width: 0`, co dọc có `min-height: 0`.
- Desktop: Trở về trái, chọn lớp phải; thành viên trái, Top 3 phải; Thông báo/Kiểm tra/Tin nhắn dưới Top 3. Danh sách cuộn trong panel.
- Mobile tổng quan đã xem: thành viên trên, Top 3 dưới, ba nút dễ tìm ở dưới. Bảng cuộn riêng, không kéo toàn trang dài để tìm điều hướng.
- Desktop chi tiết: thanh chọn phần bên trái, nội dung lớn bên phải, giữ Trở về/chọn lớp. **K:** mobile dùng thanh chọn ngang và một vùng nội dung cuộn, chưa phải mobile chi tiết đã nghiệm thu F.
- Không áp trần 940 px của form xem trước cũ cho toàn khu lớp. Form/preview riêng có thể giữ giới hạn W khi chưa có mẫu tương ứng, phải ghi đúng phạm vi.
- Header tài khoản/avatar/sao website ở nhóm cố định bên phải, không phụ thuộc Lớp học. Riêng `/classroom` và PlaySurface ẩn header/nav website, chuông/nhân vật nổi theo cơ chế có sẵn, không chừa khoảng trống bù.

### Tablet, điện thoại, bàn phím hệ thống — W/K

F chưa có tablet/mobile chi tiết hoàn chỉnh. Kế thừa mốc UI chung W 1000/680 px; khu lớp cần đọc breakpoint trong `classroom-hub.css` trước khi đổi. Không gọi breakpoint là số đo từ hai frame F.

- Tablet chuyển cột khi không đủ nội dung, không scale desktop thành chữ nhỏ.
- Lớp/lượt chơi theo `visualViewport`, `100dvh`, safe area và chiều cao thực khi xoay hoặc mở bàn phím. Khóa cuộn trang khi immersive; danh sách/panel dài cuộn nội bộ, không tràn ngang toàn trang.
- Giữ đề/ô nhập/điều khiển cần thiết thấy được. Nội dung dài theo từng câu/bước hoặc cuộn trong đề. Thu gọn khoảng cách/minh họa/phần phụ trước chữ.
- Giữ hàng số/QWERTY dưới đề. Không ép mọi phím thành 48 px làm tràn viewport; phím mobile chưa có số F xác nhận. Giữ responsive đang hoạt động và thử vùng bấm trên thiết bị thật trước khi đổi.
- Menu/dialog trong viewport, nội dung dài cuộn riêng; X và xác nhận luôn truy cập được, hàng cuối không bị ancestor overflow cắt.

## 6. Component và trạng thái

Kích thước F là của **main component** hoặc frame đã dựng, không phải width cứng mọi instance. Dùng FILL/HUG theo khung, giữ tỷ lệ ảnh. Hành vi bàn phím/focus/lỗi dưới đây là **W/K**, trừ khi ghi F cụ thể.

| Mẫu                | Cấu trúc, số liệu và màu F                                                                                                                                              | Code cần tái sử dụng                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Nút                | Main 176 × 56, padding ngang 16, gap 8, radius 24; Tone Primary/Secondary/Play/Danger, State Default/Pressed/Disabled/Loading; chữ 18/800, icon 20, đổi được label/icon | `src/components/TipyButton.jsx`, `src/styles/tipy-button.css`                                                                |
| Tab                | 168 × 56, padding ngang 16, gap 8, radius 14; Default/Selected/Disabled, chọn dùng tealSoft và chữ/viền teal                                                            | `src/features/classroom/ClassroomPage.jsx`, kiểu chung `tipy-ui.css`; không tự tách lớp trừu tượng nếu chưa cần              |
| Chọn lớp           | Main 260 × 56, instance mobile tổng quan rộng 180; radius 14, Closed/Open, chữ 20, chevron xoay                                                                         | `src/components/ActionMenu.jsx`, `src/styles/action-menu.css`                                                                |
| Thẻ thành viên     | Main 116 × 136, Default/Selected, kem/xanh nhạt, radius 24, tên ngắn 18/700; instance co theo lưới                                                                      | `ClassroomPage.jsx`, `src/features/classroom/Avatar.jsx`, `classroom-hub.css`                                                |
| Avatar             | Main 80 × 80, radius 24, FIT/contain; hồ sơ 80, dialog 56, bục desktop 64/mobile tổng quan 48                                                                           | `Avatar.jsx`, `src/characters/catalog.js`, không emoji                                                                       |
| Bục Top 3          | Rank 3/1/2 rộng 112/cao 252, thân 52/104/78; tên 18/sao 16 xanh; thứ tự 3–1–2, gold. Mobile tổng quan rộng 100, thân 36/64/50                                           | `ClassroomPage.jsx`, `classroom-hub.css`; không nhét cả bảng game cũ vào bục                                                 |
| Thông tin học sinh | Rộng 460, padding/gap 24/16, radius 24, cam nhạt; avatar, tên đầy đủ, username, tổng sao, Cộng/Trừ/Loại                                                                 | Menu trong `ClassroomPage.jsx`, `src/features/admin/StudentActionDialog.jsx`                                                 |
| Hộp sao/loại       | Rộng 480, padding 24/gap 16, trắng/radius 24; Gift/Deduct/DeductError/Remove/RemoveReady; X 48, danh tính, số dư, form, xác nhận                                        | `StudentActionDialog.jsx`, `src/components/Modal.jsx`, xác nhận loại trong `ClassroomPage.jsx`                               |
| Ô nhập/form        | Main rộng 320 theo parent, nhãn 16, box cao 52, radius 14, padding ngang 16; Empty/Filled/Error/Disabled; lỗi 14 đỏ dưới trường                                         | `src/components/ValidatedForm.jsx`, form đang có; textarea không ép vào box một dòng                                         |
| Thẻ kiểm tra       | Rộng 480, padding/gap 16/12, trắng/radius 24, tên 22/800; Role Teacher/Student × Draft/Upcoming/Open/Closed/Hidden/InProgress                                           | `src/features/assessments/AssessmentsPage.jsx`, `AdminAssessments.jsx`, `AssessmentSummary.jsx`, `ResultViews.jsx`           |
| Bài đăng/preview   | Main rộng 800, padding 24/gap 16, radius 24; người gửi, tiêu đề 28/nội dung 20, ảnh riêng, link, tài liệu                                                               | `src/features/classroom/ClassMessages.jsx`, `PostComposer.jsx`, `Attachment.jsx`                                             |
| Thông báo          | Main rộng 560, padding/gap 16, radius 24; Unread xanh nhạt/Read trắng, icon loại, tiêu đề 18/mô tả 16                                                                   | `ClassNotifications.jsx`, `src/features/notifications/StudentNotifications.jsx`, `useNotifications.js`                       |
| Trống              | Rộng 400, padding dọc 32/ngang 24, gap 16; icon, tiêu đề 22/giải thích 18                                                                                               | Trạng thái hiện có từng feature; `src/components/Loading.jsx` chỉ dùng khi đang tải                                          |
| Thanh cuộn         | Main rãnh rộng 8/radius 4/nền disabled; thumb cam rộng 8/cao mẫu 76; chiều dài theo panel                                                                               | `.hub-scroll` trong `classroom-hub.css`; W rãnh CSS 14/viền thumb 3 px giúp dễ kéo, không máy móc thu vùng tương tác xuống 8 |
| Phím bàn phím      | Main 48 × 44/radius 8/chữ 18; Default/Pressed/Hint/Disabled; Hint xanh nhạt/viền xanh, Pressed xanh/chữ trắng; instance gameplay desktop 64 × 52                        | `src/components/Keyboard.jsx`, `src/styles/play-surface.css`; không áp cỡ main cho mobile chưa dựng                          |
| Kết quả            | Frame desktop 1440 × 900, nền cảnh, ảnh sao 250 × 250 FIT, điểm → trạng thái → Quay lại trái/Làm lại phải; điểm nhiều phần riêng                                        | `src/components/CompletionScreen.jsx`, `play-surface.css`; mobile chi tiết chưa đủ F                                         |

### 6.1. Tương tác chung

- Nút thật giữ `type`, callback và disabled; loading chặn gửi trùng, `aria-busy`, nhãn xử lý rõ. Disabled không gọi hành động. CTA học sinh có icon + chữ; X có tên truy cập “Đóng…”.
- **W/K:** điều khiển ngoài QWERTY tối thiểu 48 × 48; CTA chung cao 56/chữ 18. Admin giữ bản gọn 48/chữ 16 với radius 24; Từ vựng giữ 64/chữ 22 theo yêu cầu riêng. Thanh công cụ lượt chơi và màn thấp có thể dùng bản gọn 48 để luôn thấy nội dung.
- Focus-visible W: outline nút 3 px màu focus, offset 4 px, không cắt outline. Tab/Enter/Space như native; ActionMenu thêm mũi tên/Home/End, Esc/bấm ngoài, trả focus về nút mở; `aria-selected`/`aria-expanded` đúng trạng thái.
- Modal qua `Modal.jsx`/Radix: giữ focus, khóa cuộn nền, X/Esc theo cơ chế hiện có. Ghi thao tác nguy hiểm phải khóa gửi lại/đóng theo luồng có sẵn; không bỏ cảnh báo mất bản soạn để khớp ảnh tĩnh.
- Form có label, lỗi cạnh trường, `aria-invalid`/`aria-errormessage`, focus lỗi đầu. Nhập sai không gọi API; lỗi mạng giữ bản soạn, chỉ reset sau backend xác nhận. Menu/dialog/scroll dùng được bằng chuột, cảm ứng và bàn phím.
- Tải, trống, lỗi và thành công là trạng thái khác nhau. Trống dùng câu ngắn, lỗi có Thử lại; không báo trống/Đã lưu để che lỗi. Phản hồi nhấn nhẹ, không animation lặp, tôn trọng `prefers-reduced-motion`.

### 6.2. Hành vi từng khu vực

**Lớp học:** bộ chọn chỉ có lớp được phép, danh sách dài cuộn riêng; đổi lớp giữ tab phù hợp/bỏ phản hồi cũ. Tên dưới avatar là từ cuối sau chuẩn hóa khoảng trắng, giữ dấu; tên đầy đủ/username ở nhãn truy cập và hộp thông tin, không dùng tên ngắn làm khóa. Ảnh/nền/viền/bóng cùng khung vuông, ảnh contain, không kéo méo/cắt hình. Top 3 có nhãn Sao trong lớp tuần này/khoảng ngày; ít hơn ba người chỉ hiện dữ liệu thật, phân biệt lớp trống/chưa có thành tích/lỗi. Chỉ người có quyền mở menu học sinh.

**Sao và loại:** số nguyên dương, trừ không quá số dư ở client/backend, hiện số còn lại trước xác nhận, đúng tên/avatar/tổng sao/ghi chú. Loại ghi rõ lớp/học sinh và yêu cầu đúng `accept` hai phía; chỉ xóa membership của lớp đó. Tặng ở quản lý: một lớp hợp lệ chọn sẵn, nhiều lớp cho chọn, không lớp ghi Chưa gắn lớp. Không suy quà cũ từ lớp hiện tại. Mỗi ghi hợp lệ một request và mã yêu cầu ổn định khi thử lại.

**Tin nhắn/gửi bài:** học sinh vào sau xem bài cũ của lớp, bị loại thì mất quyền đọc mới và file. Form giáo viên gồm Tiêu đề/Nội dung/Link/Ảnh hoặc tài liệu cùng preview, tối đa 3 file/5 MB mỗi file. Chọn/hủy/thay/xóa/chọn lại file/quay lại cửa sổ giữ nội dung, không upload/lưu bài. Chỉ upload lúc Đăng bài; lỗi giữ form, thu hồi URL preview đúng lúc, xử lý file mồ côi theo cơ chế hiện có. Chọn bài kiểm tra đã soạn để giao các lớp được phép dùng API hiện có.

**Kiểm tra:** giáo viên có Tạo bài, nháp/chưa đến giờ/đang mở/đã kết thúc/đã ẩn, Ẩn/Hiện/Xóa và kết quả theo quyền. Học sinh Bắt đầu/Tiếp tục, backend xác minh quyền/lịch/lượt rồi mở fullscreen trực tiếp. Từ thông báo có thể xem thông tin theo lịch, đọc thông tin không tự tạo lượt. Bài ẩn không tạo lượt mới, giữ luật lượt đang làm; xóa có xác nhận vĩnh viễn. Không đưa nút quản trị vào tài khoản học sinh.

**Thông báo:** cùng nguồn cho panel/chuông/lời nhắc, chỉ tự mở ở trang chủ. Trong lượt chơi không che đề; chờ xem sau. Đóng đánh dấu theo lô, mở/đóng lịch sử đã tải dùng cache; trống ghi “Em chưa có thông báo mới.” Chuông W tròn 56 px dưới trái, tránh nhân vật/gameplay. Sự kiện gồm kiểm tra, quà sao và bài đăng luồng lớp; reset/trừ/xóa sao không tạo thông báo. Tên theo giáo viên thực hiện, Admin hiện Thầy Hùng, không đổi định danh xác thực.

**Luyện gõ/kiểm tra:** dùng `PlaySurface`, `TypingGame`, `LessonPlayer`/adapter. Fullscreen API gọi trực tiếp từ thao tác bắt đầu; từ chối/không hỗ trợ vẫn phủ trình duyệt. Esc thoát native giữ lượt. Header gọn Quay lại/Tạm dừng và tên/thời gian/tiến độ, bàn phím dưới đề. Phím nhấn khác phím gợi ý; touch chỉ nhận một lần, phản hồi cục bộ. Giữ textarea thật/IME/composition/Unicode; resize/xoay/pause không remount engine hoặc tính thêm lượt. Rời lượt đang làm dùng xác nhận hiện có.

**Kết quả:** chính thức sau backend xác nhận; sao → điểm → Hoàn thành tốt/Chưa hoàn thành → Quay lại trái/Làm lại phải, chưa đạt có động viên. Chỉ Làm lại khi còn lịch/lượt; nhiều phần chờ đủ phần và giữ thang điểm riêng, không cộng sai đơn vị. Luyện tập giữ Luyện lại/Bài tiếp theo tiến trình. Sao minh họa không cấp thưởng; hiệu ứng/âm thanh một lần cho kết quả mới đạt, tôn trọng cài đặt/giảm chuyển động.

## 7. Nghiệp vụ và an toàn giữ nguyên

Các ràng buộc **W** không được thay bằng dữ liệu mẫu F. Chi tiết theo `ARCHITECTURE.md`, `BACKEND.md`, SQL liên quan.

- Vai trò từ backend: Admin quản trị tài khoản/lớp/game/reset và tạo/phân công giáo viên. Giáo viên chỉ lớp được giao, quản lý bài của mình, xem kết quả đúng phạm vi, cộng/trừ sao và loại thành viên theo quyền hiện có. Chưa phân công hiện “Bạn chưa được phân công lớp.” Không thêm điểm tặng hoặc nâng role để dùng UI. API/RPC/RLS/Storage kiểm tra cả đọc/ghi/file; cache/URL không chứng minh quyền.
- **Sao của bạn:** ledger SUM(amount − reset_amount), gồm sao bài học/quà/thưởng tuần và tác động trừ/reset, không cộng điểm game. Bài học chỉ phần tăng thêm/tối đa 3 sao; bằng/thấp hơn không cộng. Phân biệt best_stars với sao đã thưởng, không cấp bù dữ liệu cũ từ best. Khách không nhận sao tài khoản, chưa có store/tiền khác; nguồn/biên nhận/transaction chống lặp và đồng thời.
- **Sao trong lớp tuần này:** chỉ quà có class_id đúng lớp, thứ Hai 00:00 đến trước thứ Hai kế tiếp theo `Asia/Ho_Chi_Minh`; trừ cùng lớp/tuần giảm tới 0, reset không làm sao cũ trở lại. Không dùng tổng tài khoản/sao bài học/thưởng game/quà cũ thiếu nguồn lớp. Hòa sao dùng tên rồi user_id ổn định. Backend tổng hợp/lấy Top 3, giữ lịch sử, không ghi đè số dư mỗi tuần; timer một lần ở ranh giới tuần theo giờ server, cache lớp/tuần.
- **Chữ rơi · Khó** là bảng điểm chơi riêng, không trong bục sao. hard-v1 giữ A–Z, fall 3/minFall 1, spawn 0,95/minSpawn 0,65, max 10; +10/chữ, 3 mạng, sai lần 6 kết thúc, mỗi 500 điểm tăng tốc. Chỉ game_over hợp lệ/điểm >0/membership liên tục từ bắt đầu tới ghi/chốt đủ điều kiện; rời/vào lại là kỳ mới. Luyện tự do giữ cấu hình. Cron thưởng backend 00:05 giờ Việt Nam xử lý tuần bỏ lỡ, không phụ thuộc mở trang/tái dựng best/latest.
- **Reset sao** về số dư 0, giữ tiến độ/kết quả/mức tốt nhất/mức đã thưởng: 3 sao không nhận lại, 2→3 chỉ cộng 1; quà mới bình thường. **Làm lại từ đầu** quản trị là thao tác khác theo game: xóa dữ liệu tiến độ/kết quả/sao bài học/lượt liên quan theo backend, giữ tài khoản/nhân vật/lớp/game khác/thời gian tích lũy/quà/thưởng đã chốt. Chỉ Admin, xác nhận `accept` và biên nhận; không thử dữ liệu thật.
- Kiểm tra là snapshot bất biến sau gửi, nguồn lớp rõ/thành viên hiện tại kể cả vào sau, không suy từ tên. Mỗi thao tác kiểm tra quyền/lịch/lượt/giờ server. Adapter không gọi endpoint luyện tập/cộng sao/bảng tuần. Backend chọn tốt nhất từng phần trong lượt nộp hợp lệ, bằng điểm giữ lượt đạt trước; điểm/thời lượng/ngày nộp cùng lượt, giữ lịch sử/tổng lượt, tổng hợp trước phân trang. Khác thang không cộng chung.
- Không Nộp bài thủ công: đạt/vượt mục tiêu Chữ rơi hoặc điều kiện kết thúc, hoàn tất nội dung gõ thì tự chuyển phần/chốt cuối. Nháp cục bộ theo tài khoản/bài/lượt chỉ khôi phục sau backend kiểm tra. Một finalizer khóa nhập/đồng hồ, giữ requestId khi lỗi. Bài thường không ghi giữa lượt; bài có deadline bằng chứng thay đổi tối đa một lô/30 giây. Quá hạn chỉ tính bằng chứng server nhận trước hạn; chưa xác nhận hiện Đang lưu kết quả…/Chưa lưu được, thử lại.
- Backend phân trang quản trị học sinh/kết quả/giáo viên 7 hàng; tổng quan lớp 24 thành viên/trang; lịch sử thông báo 20 mục. Không đổi theo số ô F. Chọn cả trang chỉ tác động trang hiện tại; đổi lọc/trang bỏ chọn theo luồng có sẵn. Backend lọc/tìm/sắp xếp/tổng hợp, không N+1.
- Menu học sinh một Tùy chọn đúng quyền. Xóa tài khoản khác Loại khỏi lớp: giữ nhập đúng username/kiểm chứng xóa. Lớp lưu trữ mới Xóa vĩnh viễn; xác nhận tên lớp, giữ trạng thái Storage chưa dọn và Dọn tệp còn lại sau reload. Không tự xóa tài khoản/lớp/bài thật để thử.
- Cache đúng tài khoản/lớp/tab/trang, chia sẻ request/bỏ phản hồi cũ, admin tối đa 30 giây theo luồng hiện có. Tab/ảnh lazy, không polling liên tục/check quyền lặp/tải lịch sử từng hàng. Đổi tài khoản xóa cache riêng; dọn listener/timer/Realtime khi đổi phạm vi/rời trang. Tệp private qua endpoint cùng origin kiểm tra từng lần tải, không dùng link Storage đã ký để bỏ qua quyền.

### Khu chưa có đủ F — kế thừa W

- Bản đồ Bé chinh phục bàn phím giữ tỷ lệ đảo 1672/941 và tọa độ phần trăm `adventure.js`, 5 vùng → bài → lượt chơi. Giữ lesson ID/điều kiện mở/Cùng học/Đua xe một mình/tiến bộ/5 bài gần đây. Bản đồ cuộn ngang riêng min-width 960 khi cần, không tràn trang. Không thêm lại kho báu/store/sticker sưu tập/panel gợi ý đã bỏ. Không áp luật sai/mất mạng Chữ rơi sang bài học gõ chữ.
- Giữ `LessonPlayfield` cho world 1–5; tài nguyên `src/assets/alphabet`/`letter-stickers.js` gồm A–Z, Ă/Â/Ê/Ô/Ơ/Ư, ảnh thiếu dùng chữ đủ dấu, không tự ghép dấu hoặc sửa nhập liệu. Từ vựng world 0/9 chủ đề giữ nhánh hiện có. Bộ nền/guide theo `adventure.js`, contain/lossless, chỉ mount/tải phần cần.
- Nhân vật theo `src/characters/catalog.js`, PNG thật/Avatar chung, khác guide bài; dùng ảnh đã lưu, không bản chọn thử. Nổi mặc định desktop/mobile 96/72 px, clamp 60–160%, vị trí chuẩn hóa 0–1 theo viewport; chỉ nút nhân vật nhận pointer. Kéo/ẩn/kích thước lưu cục bộ theo tài khoản, không ghi mỗi chuyển động/thêm API; Lưu thành công mới chốt, hủy khôi phục, ẩn không đổi avatar.
- Bong bóng giữ câu `companion-speech.js`, 2,5 giây, không queue/lặp; gõ cách tối thiểu 9 giây, sự kiện quan trọng ưu tiên. Chữ W 18 đậm/nền kem/viền xanh, không chặn pointer/dưới modal; thiếu chỗ/đang chơi thì ẩn theo cơ chế có sẵn. Thông báo nói một lần theo tài khoản + notification_id tại server, hai tab/reload không phát lại; giữ cài đặt ẩn/âm thanh, không tự thêm giọng đọc.
- Chọn nhân vật dùng radio/Đang chọn/ảnh contain-lazy, Lưu ở footer không cuộn, X/Esc bỏ bản chưa lưu; header/X/footer luôn truy cập được, một vùng nội dung cuộn, đệm cuối/safe area. Âm thanh/tài khoản giữ cuộn/khóa nền. Cài kích thước ở phải danh sách desktop/dưới danh sách mobile. Lịch sử chơi chỉ quản trị, không thêm tab Tài khoản/Nhân vật.
- Điều hướng lớp chỉ theo quyền backend; giáo viên vẫn có Lớp của tôi khi chưa phân công. Người chưa có lớp có thể Luyện bàn phím; học sinh nhận kiểm tra riêng vẫn xem theo quyền. Nhóm tài khoản luôn bên phải dù mục khác ẩn/hiện.

## 8. Ánh xạ code và tiến độ đồng bộ

| Nguồn dùng chung                                                   | Trách nhiệm                                                                           |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `src/styles/tipy-tokens.css`                                       | Màu/font/spacing/radius/shadow toàn site                                              |
| `src/styles/tipy-font.css`                                         | Font hiện tại, không đổi trong đợt chuẩn hóa này                                      |
| `src/styles/tipy-button.css`, `src/styles/tipy-ui.css`             | Primitive nút/kiểu dùng chung, đổi tại nguồn khi triển khai                           |
| `src/features/classroom/classroom-hub.css`                         | Hình học lớp/scroll/responsive theo feature, không nhân bản palette                   |
| `src/styles/play-surface.css`                                      | Hình học vùng chơi/kết quả theo viewport; không đặt rule gameplay rộng trong UI chung |
| `src/components/PlaySurface.jsx`, `src/hooks/useDialogViewport.js` | Fullscreen/visual viewport, giữ engine và nội dung khi resize                         |
| `src/features/classroom/hub-cache.js`, `src/game/backend.js`       | Cache/request/phiên; không sửa để bù layout sai                                       |

### Đã áp dụng vào code ngày 20/11/2026 và phần còn thiếu

1. **Đã khớp:** 12 màu nền/chữ/viền/cam/xanh/lỗi/disabled, spacing 4–32, radius panel 24/input 14; font hiện tại cùng họ Nunito. Không đổi font hoặc tạo palette mới.
2. **Vàng:** thêm `--tipy-gold: #FFD767`, dùng cho bục; số sao xanh ngọc. Bảng màu không thay đổi dữ liệu sao.
3. **Nút:** CTA chung 56/chữ 18/icon 20/radius 24, stroke 2; phụ chữ tối/viền theo vai trò. Admin giữ 48/chữ 16/radius 24. Bản local mới chọn variant/trạng thái theo mục 3.1, giữ type/disabled/loading/callback. Từ vựng giữ kích thước riêng, dùng bảng màu/trạng thái nút chung.
4. **Lớp:** desktop padding 32/gap 24/sidebar 184/cột phải tối đa 420; avatar thành viên 80/radius 24. Mobile padding 16, ba cột thành viên, bục và điều hướng phía dưới; màn ngang thấp giữ bố cục gọn riêng. Khung bấm và ảnh luôn cùng kích thước. Bục giữ thứ tự 3–1–2, thân 52/104/78 desktop và 36/64/50 mobile.
5. **Chữ:** W nội dung 19, h1 clamp 28–36/h2 28 và leading chung; F phân cấp theo mục 4. Giữ font, chỉ tách token ngữ nghĩa cho cỡ/weight/leading thật sự cần khi triển khai; chưa có leading F xác nhận.
6. **Game/kết quả:** đã dựng desktop nhưng chưa audit từng màn, mobile mới tổng quan. Không dùng mã bản dựng dự kiến chưa ghi vào F làm số đo mobile. Đọc lại từng engine/pause/saving/error/result và thử IME/keyboard thật trước khi đổi hình học/cỡ sao/chữ/nút. Không phục hồi quy tắc 48 px/cuộn ngang cho mọi lượt chơi.
7. **Khoảng trống:** bóng, focus, leading, tablet, mobile chi tiết và prototype chưa đủ số đo F. Giữ fallback W ghi ở đây; ảnh Pressed/Loading không chứng minh tương tác chạy thật.

Chủ dự án đã cho phép áp dụng code và triển khai trong yêu cầu ngày 20/11/2026. Thay đổi giao diện không cần migration, không sửa API/phân quyền/engine. Chưa có Code Connect đã xác minh để tự áp mapping F → code. Tái sử dụng component hiện có, không tạo bản sao chỉ vì tên layer khác. Trạng thái deployment và kiểm tra thực tế nằm trong báo cáo bàn giao, không suy từ tài liệu này.

## 9. Kiểm tra và cập nhật chuẩn

- Trước khi sửa UI, xác nhận node/trạng thái đúng phần, ghi nguồn F/W/K, kiểm tra token/nơi dùng. Bị chặn thì nêu phần thiếu, không tuyên bố đối chiếu mới nhất. Cập nhật chuẩn và primitive/token cùng thay đổi triển khai, kiểm tra nơi bị ảnh hưởng.
- Kiểm tra desktop/tablet/mobile, ít nhất cỡ tham chiếu 1440 × 900 và 390 × 844; thêm nhỏ/ngang theo phạm vi. Thử chữ dài/dấu Việt/tên ngắn trùng/danh sách đông/trống/hàng cuối/safe area/bàn phím hệ thống, tương phản, focus, reduced motion.
- Thử Default/Pressed/Selected/Open/Closed/Loading/Disabled/Error/Empty/Success theo component; X/Esc/ngoài menu, Tab/Enter/Space/mũi tên và trả focus. Đổi bố cục không gọi API hoặc bắt đầu lại lượt.
- Khi code đổi chạy `npm run build`, `npm test` và kiểm tra luồng liên quan: `scripts/check-classroom-hub.mjs`, `scripts/check-play-surface.mjs`, `scripts/check-assessment-autosave.mjs`. Script bố cục trước hub/auto-finish không thay nghiệm thu hiện tại. Dùng database/tài khoản thử, không gửi đề/tặng/reset/xóa dữ liệu thật.
- Tài liệu thuần túy: Prettier hai file, `git diff --check`, kiểm tra đường dẫn/node ID/hex/số liệu/mâu thuẫn. Không bắt buộc build/test gameplay khi runtime không đổi; báo rõ không có kiểm thử giao diện mới.

### Vệ binh bàn phím · tích hợp phát hành 21/11/2026

`/#typing/guard` là game thứ ba ở `/#typing`; thẻ dùng cùng GameLibrary/TipyButton,
ảnh tàu + thiên thạch từ `public/guard-art`, giữ tỉ lệ bằng object-fit/SVG viewBox.
Cấu hình online dùng `games.config`, Admin chỉnh ở bảng quản trị hoặc bánh răng
trong game; cùng form/validation ba màn, ba đợt. Mỗi lượt GET cấu hình mới và giữ
snapshot. Bản `/dev/keyboard-guard` vẫn độc lập/localOnly cho phát triển.
Tên/điểm/sao kết quả online là của lượt chơi, chưa cộng tài khoản hoặc xếp hạng.
Các thông số sprite, nền, hurt và bố cục dọc đã duyệt ở phần trên được giữ.

### Bài kiểm tra Vệ binh bàn phím

Kế thừa form, ContentPicker, TipyButton, AssessmentSummary, trang kết quả và PlaySurface hiện có; không suy thêm token từ Figma. Người tạo chọn nội dung theo mã gốc, lọc chủ đề/tìm kiếm và xem/bỏ danh sách đã chọn. Form riêng hiển thị 1–3 đợt, số mục tiêu, tốc độ, khoảng sinh, FPS, thứ tự/lặp và hai ngưỡng điểm. Lỗi cấu hình chặn lưu tại trình duyệt và backend. Xem thử ghi rõ không tính lượt/kết quả.

Khi học sinh vào bài, engine dùng nội dung/cấu hình snapshot; không có Settings Admin hoặc màn chọn chế độ tự do. Kết quả chỉ xuất hiện sau xác nhận backend, điểm guard dùng đơn vị điểm riêng; chi tiết có độ chính xác và số thiên thạch phá được. Giữ Quay lại bên trái, Làm lại bên phải theo số lượt/lịch còn hiệu lực. Phần chưa lưu hiển thị trạng thái và Thử lại bằng luồng chung.

### Cách xác nhận từ Vệ binh — bản local 27/11/2026 (W)

Tái sử dụng select của GuardSettings/GuardAssessmentEditor: nhãn Cách xác nhận từ, hai giá trị Tự động bắn khi gõ đúng và Nhấn Enter để kiểm tra và bắn (mặc định lượt mới). Không đổi font/token hoặc suy thông số Figma mới. Ô nhập tiếng Việt giữ nguyên giá trị, caret/selection và composition; Enter-mode trung tính khi đang soạn, hướng dẫn Nhấn Enter để kiểm tra và bắn, chỉ báo Chưa đúng sau xác nhận sai. Settings chỉ Admin, thay đổi từ lượt tiếp theo; phần làm bài dùng lựa chọn trong snapshot.

### Telex tích hợp Vệ binh · bản local 28/11/2026 (W)

Ô nhập dùng ViệtTelex Core 1.0.0 (MIT), chỉ gắn vào input của game; Telex mặc định mỗi lượt, không đọc chế độ nhập cũ đã lưu. Không có select ngôn ngữ hoặc hướng dẫn thường trực. Giữ font/token hiện tại và nhường composition từ bộ gõ ngoài. Không suy thêm giá trị Figma. Ô nhập gọn nằm phía trên tàu, không xoay theo tàu; vừa viewport 1440×900, 390×844, 844×390. Enter giữ quy tắc hiện tại; tự động + Telex chờ Space/Enter chốt từ, giữ khoảng trắng trong cụm từ chưa hoàn tất.

Thông báo đầu lượt: “🚀 Gõ tiếng Việt bằng Telex ngay trong game. Tắt UniKey để tránh trùng dấu. Nhấn Enter để bắn!”; tự động thay câu cuối bằng “Gõ đúng từ để bắn.” Hiện đúng một lần mỗi lượt mới, sau 5 giây bắt đầu mờ 180 ms, không lặp khi pause/resume/đổi đợt. Vị trí góc trên trái vùng chiến đấu, chừa cụm HP/energy bên phải; pointer-events none, không đổi focus. Giảm chuyển động tắt animation/transition. Timer được dọn khi rời lượt/chơi lại.

### Kho trò chơi — tinh gọn local 01/12/2026 (W)

Giữ tiêu đề trang, mô tả ngắn, ba thẻ theo thứ tự hiện có và nút chơi có nhãn cụ thể. Bỏ tiêu đề mời chọn thứ hai, nhãn Sẵn sàng chơi lặp ở từng thẻ và khối quảng bá trò chơi tương lai lặp ở cuối. Game chưa hỗ trợ vẫn có Sắp ra mắt và nút disabled. Giữ nút Quay lại, link tên Vệ binh, focus bàn phím, nội dung/lượt chơi và bố cục responsive hiện có. Không suy thêm màu/kích thước từ Figma; font, màu và TipyButton không đổi. Bản ảnh nhẹ giữ tỷ lệ; PNG gốc/dự phòng được giữ, sprite gameplay không dùng thumbnail giới thiệu.
