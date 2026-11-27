# TIPY backend · Supabase + Vercel

## Khu vực Lớp học 19/11/2026

Migration mới 20261119122457_classroom_hub.sql (nguồn db/classroom_hub.sql), sau teacher_roles. Đã kiểm thử trên PGlite riêng và áp dụng lên Supabase tipy-stem (pjzsszjcymcfyamycidx) ngày 19/11/2026. Tên phiên bản đồng bộ với lịch sử migration do Supabase cấp.

- GET classroom_hub xác minh quyền hiện tại một RPC, phân trang 24 thành viên, tổng hợp số dư theo trang chỉ cho staff và Top 3 sao lớp/tuần. GET class_posts chỉ tải khi mở Tin nhắn, 20 bài/trang; postId mở trực tiếp bài cũ từ thông báo sau kiểm tra lớp. GET class_notifications lọc cùng ledger theo tài khoản/lớp trước phân trang 20.
- POST class_remove_member: backend yêu cầu Educator và accept, SQL xác minh phân công hiện tại, khóa membership, is_active=false đúng lớp và biên nhận class_member_removals theo UUID. Retry không loại lần nữa, không xóa Auth/profile/lịch sử hay lớp khác. Bảng mới bật RLS, không cấp anon/authenticated; chỉ service_role gọi RPC. Storage và API đọc dùng membership hiện tại.
- Trừ sao dùng lại transaction tipy_deduct_stars, mở helper scope cho giáo viên có lớp cụ thể đang dạy; số nguyên dương/số dư/request/actor được kiểm tra lại. Gift/deduct trả tổng sao và overview của lớp trong cùng HTTP response để vá cache, không GET riêng theo hàng. Request và balance advisory lock giữ chống ghi trùng/âm. Tặng/trừ giữ khóa share trên membership tới commit; Loại khóa update trên cùng hàng, không tặng sao qua một membership đã bị loại. Không tạo thông báo trừ/reset.
- Assessments thêm hidden riêng, không thay status hoặc snapshot. List lọc classId/quyền trước phân trang; visibility chỉ Admin hoặc tác giả giáo viên còn quản lý tất cả nơi nhận. Hidden chặn tạo lượt mới; lượt đang làm tiếp tục checkpoint/submit theo quyền/hạn cũ. Không xóa kết quả khi ẩn/hiện. Xóa vĩnh viễn giữ cơ chế accept cũ.
- Post notice dùng trigger insert và membership activation, unique(user_id,kind,source_key), kind post; thành viên mới được nhận thông báo và xem bài cũ. Global bell/SSE và tab lớp đọc cùng ledger; post bị gỡ hoặc người đã ra lớp bị lọc trước trả dữ liệu. Payload thông báo kiểm tra kèm một classId thuộc membership hiện tại để điều hướng; ID xác thực không đổi.
- Cache theo tài khoản/lớp/tab/trang, chia sẻ promise và bỏ phản hồi cũ; focus xác minh danh sách lớp, API 403 kích hoạt dọn quyền. Không thêm Realtime lớp: dùng kết nối thông báo per-user có sẵn và sự kiện cache hiện có. Timer serverNow/nextWeekAt duy nhất đổi bảng tuần, cleanup khi đổi lớp/rời trang.
- node scripts/check-classroom-hub.mjs dùng Chrome + HTTP dispatcher + migration SQL thật trên PGlite, Auth/Storage giả lập. Không chạm dữ liệu thật. PGlite một kết nối không chứng minh cạnh tranh nhiều kết nối hosted; quyền Auth/Storage production cần smoke test sau triển khai. Chrome kiểm tra 1440×900, 768×1024, 390×844, 844×390 và 320×568; lớp trống, 29 thành viên, trùng tên ngắn, menu cuối, giáo viên nhiều lớp và phản hồi cũ tới chậm. Network fixture: tổng quan lớp mới 1 GET, tab/lớp cache 0 GET, đứng yên/menu/chọn-hủy ảnh/sai accept 0 ghi; cộng/trừ/loại hợp lệ 1 POST mỗi thao tác. Các script check-post-composer và check-teacher-roles đã đổi sang bố cục mới.

## Vai trò giáo viên

Migration 20261119101038_teacher_roles.sql, nguồn db/teacher_roles.sql, chạy sau class_week_stars trước khi phát hành frontend/backend vai trò mới. Đã kiểm thử trên PGlite riêng và áp dụng lên Supabase tipy-stem ngày 19/11/2026. Tên phiên bản đồng bộ với lịch sử migration do công cụ Supabase cấp.

- profiles.role thêm teacher; không đổi bất kỳ Admin hiện có. class_teachers lưu lớp, teacher_id, assigned_by và assigned_at, có chỉ mục theo giáo viên. Lớp lưu trữ ngừng quyền nhưng giữ phân công để phục hồi; Admin vẫn có thể khóa giáo viên đang giữ phân công ở lớp lưu trữ.
- Chỉ HTTP teacher_create/teacher_save và GET teachers của Admin. Tạo Auth dùng cơ chế username/email HMAC/PIN hiện có; signup luôn ép student. Sau tạo Auth, RPC tipy_teacher_admin phân quyền và gán lớp trong cùng transaction. Nếu Auth đã tạo mà SQL/lần trả lời lỗi, thử lại cùng mã yêu cầu nhận lại cùng tài khoản. Metadata server lưu actor/request/hash, không lưu PIN gốc. Retry sau thành công không ghi đè phân công/khóa mà Admin đã đổi sau đó. Không xóa tài khoản để xử lý lỗi tạm thời.
- Session đọc role/is_active từ profiles mỗi API; khóa có tác dụng dù JWT chưa hết hạn. Teacher không được nhận role từ body/user_metadata. Các RPC mới chỉ service_role; helper RLS trong tipy_private dùng auth.uid và quyền hiện tại, không cấp thêm quyền ghi trực tiếp hoặc quyền Storage cho trình duyệt.
- tipy_manages_class và tipy_manages_student kiểm tra profile đang hoạt động, lớp chưa lưu trữ, phân công và membership hiện tại. Dùng cùng phạm vi cho classroom, báo cáo, file download, tặng sao và bài kiểm tra. Student selector lọc/phân trang 7 hàng ở backend; không trả tên lớp ngoài phạm vi. Kết quả kiểm tra lọc học sinh trước phân trang, lịch sử cũng kiểm tra lại người học. Bài dùng nhiều lớp chỉ cho sửa/xóa/retake nếu giáo viên là tác giả và còn quản lý mọi nơi nhận.
- Giáo viên dùng tipy_class_star_gift với classId bắt buộc, số nguyên dương và receipt requestId. Giữ khóa request rồi star-balance, sổ star_rewards và student_admin_actions, nguồn lớp và thời điểm cùng transaction; notification dùng tên người tặng. Tổng tài khoản và bảng sao lớp tuần giữ luật hiện tại. RPC reset/gift cũ của Admin không mở cho teacher; migration classroom_hub bổ sung trừ sao có classId bắt buộc cho giáo viên theo yêu cầu mới. Chưa có điểm tặng riêng, chủ dự án đã chọn chưa bổ sung.
- Upload chỉ được cấp trong lớp đang được giao; publish kiểm tra lại quyền và uploaded_by trong transaction. Gỡ bài kiểm tra cả tác giả/phân công. Tải file/preview tiếp tục stream qua API kiểm tra quyền hiện tại, không phát link Storage đọc có thể dùng sau khi thu hồi. Token upload đã cấp trước có thể hoàn tất upload dở; mất quyền không thể xuất bản hoặc đọc tài liệu riêng.
- Frontend dùng lớp bootstrap một lần, dùng lại khi đổi khu vực làm việc, làm mới khi focus/quyền thay đổi. Đồng bộ phân công trong các tab cùng trình duyệt bằng storage event; không polling. API/RPC vẫn quyết định quyền mọi request. Cache completed quản trị giữ nguyên cho Admin; teacher chỉ dùng state và hợp nhất request đang tải, không dùng cache kết quả cũ để bỏ qua kiểm tra quyền. Khi quay lại hộp chọn file, giáo viên giữ form nếu vẫn có quyền.
- Kiểm tra: tests/teacher-roles.test.js chạy migration thật, kiểm tra nguồn sao, quyền API/RPC/RLS và file, chống retry, protected Admin và 7 hàng/trang. scripts/check-teacher-roles.mjs dùng HTTP dispatcher + SQL PGlite/Auth/Storage fixture, kiểm tra UI 390/1440, 0 request menu/dữ liệu sai, một POST tạo giáo viên/tặng sao, mất quyền/khóa và đổi tài khoản cùng ứng dụng. PGlite một kết nối không chứng minh cạnh tranh PostgreSQL nhiều kết nối; Auth/Storage thật cần smoke test sau triển khai.

## Sao trong lớp tuần này

Migration `20261113174557_class_week_stars.sql` (nguồn `db/class_week_stars.sql`) chạy sau `star_deductions`, đã áp dụng lên Supabase tipy-stem. Thêm `star_rewards.class_id` và `class_awarded_at` cho quà mới, giữ amount/reset_amount và tổng tài khoản. Backfill chỉ khi biên nhận gift đã lưu classId có thật; không suy từ tên hoặc lớp đang học. Dữ liệu cũ thiếu nguồn vẫn nằm trong tài khoản, không vào bảng lớp.

- API tặng luôn đi qua `tipy_class_star_gift`: quản lý chọn lớp từ dữ liệu đã tải (một lớp chọn sẵn, nhiều lớp bắt buộc chọn, không lớp ghi rõ chưa gắn lớp). SQL kiểm tra admin và thành viên/lớp active; tự chọn một lớp nếu caller cũ không truyền, từ chối khi nhiều lớp chưa chọn. Nguồn lớp và thời điểm clock_timestamp được ghi trong cùng transaction sau khóa số dư. Retry không đổi nguồn lớp hoặc cộng lại; retry quà cũ không tự gắn lớp. Trừ sao áp dụng cùng chọn lớp, ghi classId/deductedAt trong biên nhận hiện có.
- Bảng lớp tổng hợp quà giáo viên có nguồn lớp trùng với lớp đang xem trong khoảng [thứ Hai 00:00, thứ Hai kế tiếp 00:00) ở Asia/Ho_Chi_Minh. Trừ đúng lớp/tuần làm giảm theo thứ tự sự kiện, chặn ở 0 từng bước: trừ khi 0 không tạo khoản nợ cho quà đến sau. Reset sao tạo mốc xóa điểm tuần hiện tại; quà sau reset tính bình thường, quà trước reset không xuất hiện lại. Xem tuần đã kết thúc lấy trạng thái trước cuối tuần, không để một reset ở tuần sau xóa lịch sử tuần trước. Không ghi đè số dư hay thêm cron tuần.
- `tipy_class_week_stars` tổng hợp theo lô, RPC `class_stars` giữ quyền và dữ liệu Chữ rơi · Khó, trả thêm serverNow/nextWeekAt. Sao bài học/thưởng game vẫn cộng tài khoản, không cộng bảng sao lớp. Client cache 30 giây theo lớp/tuần, xóa đúng lớp khi tặng/trừ, giữ tổng tài khoản qua response. Một timer theo khoảng thời gian server và performance.now cập nhật một lần khi chuyển tuần; dọn khi rời trang. Không polling hoặc GET theo từng học sinh.
- Kiểm tra SQL `tests/class-week-stars.test.js`: nguồn lớp, quà cũ, trừ/reset, không âm, lịch sử và ranh giới UTC 17:00 Chủ nhật = 00:00 thứ Hai Việt Nam. Chrome `scripts/check-star-deductions.mjs` đo menu, chọn lớp, cache, avatar cùng hàng và chuyển tuần bằng đồng hồ server giả lập; phép ghi dùng API thật + PGlite riêng, không thay dữ liệu học sinh thật.

## Trừ sao và kết quả tốt nhất

Hai migration đã áp dụng lên Supabase `tipy-stem` (`pjzsszjcymcfyamycidx`): `20261113170953_star_deductions.sql` và `20261113170956_assessment_best_results.sql`; áp dụng sau migration sao/thông báo và kết quả hiện có, trước frontend/backend mới. Bản nguồn ở `db/star_deductions.sql`, `db/assessment_best_results.sql`. Không backfill hay sửa điểm/lượt cũ.

- `star_deduct` nhận số nguyên dương, reason qua trường message tối đa 240 ký tự, userId/requestId và classId khi thao tác trong lớp. SQL khóa request rồi khóa số dư `star-balance:<user>`, kiểm tra số dư mới nhất, tăng phần đã tiêu thụ `reset_amount` của receipt hiện có. Không đổi amount, tiến độ hoặc trần thưởng bài; tổng sao và xếp hạng hiện có tự trừ đúng. `student_admin_actions` action deduct giữ actor, học sinh, amount/message/classId, số dư trước/sau, thời điểm; retry trả số dư hiện tại mà không trừ thêm. Không INSERT thưởng nên không tạo thông báo tặng sao.
- Mô hình quyền hiện tại chỉ có admin/student; admin được quản lý mọi lớp, không có vai trò giáo viên giới hạn riêng. Không tạo thêm hệ quyền. Thao tác có classId kiểm tra lớp active và đúng thành viên active trong transaction; gọi trực tiếp với học sinh/lớp không khớp bị từ chối. Học sinh không được gọi RPC hoặc API thay đổi sao. `tipy_class_member_balances` tổng hợp số dư của thành viên trong một RPC khi tải lớp cho admin; không truy vấn theo hàng, không trả username/số dư quản trị qua RPC cho học sinh. Mở menu dùng dữ liệu đã tải. Ghi thành công trả tổng mới để vá bảng/thành viên; sự kiện hiện có chỉ tải lại bảng xếp hạng đang mở, dọn listener khi rời trang.
- Kết quả tốt nhất: backend xét từng section từ các lượt submitted_at khác null; Chữ rơi dùng score, bài học dùng accuracy, bằng điểm ưu tiên submitted_at sớm rồi attempt_number/UUID ổn định. Giữ toàn bộ kết quả phần và metadata của lượt thắng, không ghép ngày/thời lượng của lượt mới nhất. SQL batch tổng hợp trước sort/phân trang 7 học sinh, không tải lịch sử vào browser. Điểm sắp theo Chữ rơi nếu có, nếu không phần đầu; sort thời gian/ngày nộp theo phần đầu. Lịch sử paged 20 lượt, giới hạn làm lại và trạng thái lượt hiện tại giữ nguyên; “Kết quả của em” lấy best_sections qua API được kiểm tra quyền cũ.
- Kiểm tra: `tests/star-deductions.test.js`, `tests/assessment-best-results.test.js`; Chrome `scripts/check-star-deductions.mjs` dùng API handler thật và SQL PGlite riêng, báo Network tại `test-results/star-deductions/network.json`. PGlite một kết nối kiểm tra idempotency và kết quả xen kẽ, không chứng minh cạnh tranh nhiều kết nối trên PostgreSQL hosted.

## Thông báo học sinh

Migration `supabase/migrations/20261113092435_student_notifications.sql` chạy sau `assessment_class_access.sql` và `20261113080419_student_star_balance_reset.sql`. Đã kiểm thử trên PGlite riêng và áp dụng vào Supabase `tipy-stem` (`pjzsszjcymcfyamycidx`) ngày 13/11/2026, lịch sử version `20261113092435`. Cài migration không backfill quà cũ hoặc tự gửi bài thật. Đã xác minh RLS, bốn trigger, publication Realtime và quyền RPC chỉ service_role.

- `student_notifications` giữ user_id, loại, khóa nguồn duy nhất, snapshot nội dung, presented_at và spoken_at. RLS bật, không cấp bảng/RPC cho anon/authenticated; API lấy user_id từ session đã xác thực và SQL kiểm tra student active. Chỉ service_role gọi hàm; không SECURITY DEFINER và không endpoint cho học sinh tự tạo thông báo.
- Trigger sau publish tạo một thông báo/người nhận, cùng transaction gửi bài. Trigger assignment chỉ tạo khi đề đã published. Trigger thêm/kích hoạt thành viên gọi sync assignment hiện có; học sinh vào sau vẫn nhận bài theo class target. Unique user/kind/source chống gửi lại và nhiều nguồn nhận. Mỗi INSERT reward source teacher tạo một thông báo cùng transaction tặng; UPDATE/reset hoặc thưởng bài/tuần không tạo. Lỗi transaction rollback cả sự kiện lẫn thông báo.
- GET `notifications&page=N` dùng một RPC, tối đa 20 mục, mục chưa trình bày trước rồi mới đến lịch sử, tổng/đếm tại backend. Mỗi lần đọc kiểm tra lại quyền assessment; bài mất quyền được lọc, bài bị xóa giữ lịch sử và vô hiệu hóa Xem bài. Nút Xem bài vẫn dùng API `assessment`, không đi thẳng tới engine hoặc endpoint luyện tập.
- POST `notifications_present` gộp tối đa 50 ID, speak boolean; bỏ qua ID không thuộc phiên. Khóa dòng và điều kiện presented_at null chọn một tab duy nhất được nhận danh sách spoken. Phản hồi gồm trang đầu mới, không gọi GET sau ghi. Đóng trên 50 mục chia lô. Pending localStorage theo user giúp đóng rồi reload không tự bật lại khi mất phản hồi; thử lại đồng bộ không phát lời nhắc lần nữa. Revision UTC microsecond chặn snapshot cũ ghi đè kết quả đã đánh dấu.
- Bootstrap ghép trang đầu vào dữ liệu tải tài khoản; component lazy giữ một cache và một EventSource cho từng tài khoản. GET `/api/notification-events` xác thực cookie HttpOnly, giữ Supabase Realtime/service client hoàn toàn ở server, chỉ đăng ký INSERT và filter user_id đúng phiên. Sau SUBSCRIBED gửi snapshot để bù khoảng trống bootstrap/đăng ký. Burst gộp 150 ms thành một lần đọc/truyền snapshot, không có GET cho từng thông báo.
- SSE heartbeat 25 giây chỉ gửi comment, không đọc DB. Kết nối tự gia hạn sau 240 giây (maxDuration 300), không polling dữ liệu. Khi lỗi, dừng và thử lại khi focus/online/người dùng yêu cầu; rời tab/đăng xuất/đổi tài khoản đóng nguồn và gỡ kênh/listener/timer. Sự kiện storage `tipy-session-changed` xóa phiên/cache cũ ở tab khác trước khi bootstrap lại, không phát token hoặc mật khẩu ra client.
- Realtime cần publication `supabase_realtime`; migration thêm bảng nếu publication có sẵn (PGlite thử không có). Khi triển khai cần xác minh publication, kết nối SSE và gia hạn trên Vercel thật. HTTP/SSE localhost trong `scripts/check-notifications.mjs` dùng handler/API/SQL thật trên PGlite, bus cục bộ thay cho Supabase Realtime; không đo độ trễ hosted.
- Tên hiển thị giáo viên “Thầy Hùng” dùng hằng chung cho profile admin trả về và dữ liệu bài kiểm tra/bài đăng/thông báo; tên/ID xác thực và dữ liệu gốc không đổi.

## Bài kiểm tra

Mở rộng bằng `db/assessment_policies.sql` sau `assessments.sql`, và `db/assessment_schedule.sql` trên Supabase đã có pg_cron. Không thêm bảng/tài khoản: mỗi attempt thêm definition snapshot, deadline, closed_reason; backfill đúng definition cũ, không đổi điểm cũ. Snapshot gửi cho học sinh loại bỏ nơi nhận và selection. Bài đã gửi bất biến, muốn đổi lịch/mục tiêu phải tạo bản mới. Mặc định cũ: luôn mở, một lượt, không tự áp mục tiêu.

Chữ rơi targetScore do backend xác thực số nguyên dương; điểm vẫn từ correct × 10 và validator hiện có. Outcome good/practice được tính ở backend và SQL từ cấu hình từng lượt; các phần khác không tự có ngưỡng. Không cộng các thang điểm thành tổng.

Schedule chụp UTC từ giờ Việt Nam; mọi start/checkpoint/submit dùng đồng hồ DB. Start khóa assignment và dùng lượt đang dở, không trừ lại khi reload/hai tab. Repeat none/limited/unlimited độc lập schedule; limited N lần thêm là N+1 tổng lượt, quyền cấp thêm hiện có dùng max để gửi lặp không tăng nhiều lần. Theo dõi số lượt khi start, không khi submit.

`tipy_expire_assessments` chốt lượt đến hạn từ checkpoint đã được server xác thực, submitted_at bằng deadline; không chấp nhận thêm payload trễ. Chạy mỗi phút bằng job `zunimo-assessment-deadlines`, đồng thời kiểm tra trong mọi RPC đọc/ghi để đóng ngay ở lần truy cập sau. Chạy lại an toàn. Khi offline chỉ dữ liệu đã tới server được tính; văn bản chưa xác nhận/checkpoint chưa gửi không thể phục hồi từ máy đã đóng. Queue client nhận cả checkpoint đã được tự nộp và dừng ghi. UI dùng serverNow + performance.now để phản ánh deadline, không quyết định quyền bằng giờ thiết bị.

GET assessment_results gọi action SQL results_v2: tìm tên/username, lớp active, trạng thái, sort số/giờ thật, tie tên/UUID trước LIMIT 7. Mỗi hàng gồm latest, latest_submitted và best_sections, không tải toàn bộ lịch sử xuống bảng. SQL action results cũ được giữ trong giai đoạn rollout để backend cũ vẫn hoạt động. GET assessment_attempts phân trang 20 lượt, chỉ self hoặc admin, best_sections tính trên toàn bộ lượt đã nộp. Luôn phân tách điểm Chữ rơi và độ chính xác gõ chữ. Teacher hiện tại là role admin quản lý toàn bộ lớp; không thêm role hoặc nới phạm vi.

POST assessment_delete chỉ admin hiện có (phạm vi toàn bộ lớp), yêu cầu confirm đúng `accept` và title khớp, khóa cùng exam với start/write. Xóa thật assessments, FK cascade chỉ xóa assignments → attempts và assessment_class_targets. SQL xác minh không còn hàng phụ thuộc trước trả deleted/permanent; lỗi rollback toàn transaction, gửi lại khi row đã vắng vẫn an toàn. Không tác động profiles, classes, bài khác hoặc luyện tập. ID đã vắng trả 410 “Bài kiểm tra đã được xóa” khi detail/start/checkpoint/submit; actor sai quyền vẫn bị kiểm tra. Bài cũ status deleted được giữ nguyên đến khi admin xác nhận xóa vĩnh viễn, không tự dọn trong migration. UI xóa cache danh sách/chi tiết, chặn gửi trùng, hiển thị lỗi ngay trong modal.

`db/assessment_class_access.sql` chạy sau assessment_policies: bổ sung quan hệ assessment_class_targets(exam,class) có FK cascade, RLS và chỉ service_role. Backfill chỉ từ definition.targets.classIds hoặc assignment.class_ids là UUID nguồn lớp có bằng chứng; không suy từ targetNames/tên học sinh. Publish lưu lớp nhận bền vững, được gửi cho lớp rỗng. Hàm tipy_sync_assessment_assignments tạo hàng người nhận còn thiếu khi student list/detail/start/write hoặc giáo viên xem kết quả; chỉ active student/member/class, ON CONFLICT DO NOTHING giữ nguyên allowed_attempts, direct, lượt và kết quả hiện có. Giờ đóng không chặn việc nhìn thấy bài: chỉ chặn start/ghi theo quy tắc lịch hiện có. Không thêm hệ auth hoặc bảng bài học.

Quyền đọc/ghi đối chiếu direct hoặc assessment_class_targets + class_members active + classes chưa lưu trữ ngay trong DB; class_ids snapshot cũ không còn tự cấp quyền runtime. Rời một lớp chỉ mất nguồn lớp đó, vẫn truy cập nếu còn direct hoặc lớp khác. Nhiều nguồn dùng một hàng/user/exam, không tạo lại lượt. Assignment cũ được giữ cho lịch sử giáo viên; người mới được đồng bộ khi mở bảng kết quả để hiện Chưa làm mà không phải tự vào bài trước. HTTP student chỉ nhận snapshot đã bỏ toàn bộ nơi nhận.

Migration `db/assessments.sql` bổ sung ba bảng vào database hiện tại: `assessments` (nháp/snapshot đã gửi), `assessment_assignments` (mỗi người nhận một hàng, gộp nguồn lớp và chỉ định riêng), `assessment_attempts` (checkpoint và kết quả từng lượt). FK dùng profiles/classes hiện có; quan hệ nguồn lớp hiện tại nằm ở assessment_class_targets, khi mở luôn đối chiếu class_members/classes đang hoạt động. Xóa/lưu trữ/rời lớp mất quyền nhận qua lớp; bản ghi kết quả vẫn được giữ cho giáo viên, không xóa đề dùng chung. Xóa học sinh cascade assignment/lượt riêng. Không có bảng tài khoản hoặc engine mới.

RLS bật, anon/authenticated không có quyền bảng/RPC. Hàm service-only `tipy_assessment` kiểm tra profile active/role từ DB, kiểm tra quyền người nhận mỗi lần đọc/ghi; actor API lấy từ session, bỏ qua role/userId giả. Admin là quyền giáo viên hiện có và quản lý toàn bộ lớp theo cơ chế hiện tại. Bản nháp không có assignment và không thể đọc bằng đổi ID. Phản hồi học sinh không chứa danh sách người nhận. Danh sách/kết quả phân trang 20 hàng; bộ chọn người nhận dùng students_page sẵn có (7 hàng).

GET `assessments`, `assessment`, `assessment_results`; POST `assessment_save`, `assessment_publish`, `assessment_start`, `assessment_checkpoint`, `assessment_submit`, `assessment_retake`. Save/publish/results/retake chỉ admin. Backend tạo snapshot từ ID của 327 nội dung thật (30 bài chính + 9 chủ đề từ vựng), không tin target/kind/điểm từ browser; Chữ rơi chỉ nhận bộ phím và độ khó hỗ trợ, chụp cấu hình server lúc lưu. Đã gửi bất biến; thay đổi kho gốc không thay snapshot, muốn thay phải tạo bản mới.

Publish khóa nháp, lưu liên kết lớp và các người nhận trực tiếp, đồng bộ thành viên hiện tại lẫn người vào sau. SQL xác minh lớp active và hồ sơ student; bài gửi bất biến về nội dung/cấu hình nhưng nguồn lớp theo quan hệ thành viên hiện tại. Save dùng phiên bản và mã yêu cầu; gửi lại không tạo trùng assignment/attempt, xung đột không ghi đè. Retake theo UUID lượt đã nộp dùng max để mở thêm một quyền, gửi lặp không tăng nhiều lần; số lượt/schedule theo snapshot đã mô tả ở trên.

Checkpoint và submit khóa assignment/lượt, kiểm tra revision và mã yêu cầu/hash chống gửi trùng/hai tab. Backend chấm theo snapshot, kiểm tra đúng Unicode, số lỗi hợp lệ/không lùi, thời gian không vượt đồng hồ server; Chữ rơi dùng validateProgress và kiểm tra snapshot engine có thể phục hồi. Thời gian chờ sinh chữ đã âm được chuẩn hóa về 0 trước lưu, không nới giới hạn xác thực. Kết quả từng phần giữ điểm/counters/độ chính xác/thời gian riêng; không cộng các thang điểm. Cơ chế kiểm tra tính nhất quán như engine hiện tại, không chứng thực bàn phím hay chống bot.

Adapter LessonPlayer/TypingGame không gọi RPC luyện tập; tổng sao, player_game_stats, player_lesson_progress và bảng tuần không ghi. Tiến trình và đoạn đang gõ được giữ cục bộ theo tài khoản/bài/lượt, không gọi API theo phím hoặc từng giây. Backend kiểm tra lượt khi Bắt đầu/Tiếp tục trước khi khôi phục bản nháp đúng revision. Bài không hẹn giờ chỉ ghi kết quả khi kết thúc; bài có deadline gửi bằng chứng thay đổi tối đa một lô/30 giây để cơ chế hết hạn máy chủ vẫn chấm được. Queue giữ nguyên requestId khi mạng lỗi; một finalizer chặn sự kiện kết thúc trùng. Đạt mục tiêu Chữ rơi hoặc hoàn tất nội dung gõ tự chuyển phần, xong mọi phần mới submit; kết quả chính thức chỉ hiện sau submitted_at. Gõ chữ ghi thêm score/scoreMax theo độ chính xác thang 100, tương thích kết quả cũ và quy tắc chọn tốt nhất. Hai tab xung đột phải mở lại, không ghi đè. Ba action mang nội dung lớn có body tối đa 256 KB; các action cũ giữ 16 KB. Không gửi bài thử hoặc nộp bài cho lớp thật để kiểm tra.

## Sao thưởng và xếp hạng tuần

`db/stars.sql` bổ sung sổ `star_rewards` unique user/source/key (không đổi điểm cũ), cột awarded_stars/award_play_id/reward_status riêng với best_stars. Bài cũ đã hoàn thành chỉ có receipt legacy 0 sao vì snapshot best/latest không chứng minh lần đầu; không cấp bù suy đoán. Wrapper RPC kết thúc bài khóa cùng hàng stats như begin/save, ghi tiến độ và nguồn thưởng trong cùng transaction; tổng từ SUM receipt nên ghi thưởng và tổng hiển thị nguyên tử. Reset kỹ thuật không xóa receipt. RPC/table chỉ service_role, không có HTTP cộng sao/chốt thưởng cho học sinh.

Quy tắc hiện tại thay khóa thưởng lần đầu bằng `db/lesson_star_upgrades.sql` (chạy sau stars/student_actions). Mỗi bài có một receipt lesson: amount là tổng thực thưởng cao nhất, tối đa 3. Lượt hoàn thành được backend chấm, SQL chỉ cộng max(0, sao hợp lệ mới − amount cũ), cập nhật receipt/awarded_stars và last_award_delta cùng transaction. last_award_delta lưu phần tăng riêng của lượt cuối để retry trả đúng +1 thay vì tổng 3; cả fast path API và SQL dùng trường này. Cùng khóa stats với begin/save/reset ngăn hai tab cộng trùng; lượt bị thay thế không được thưởng. Không chặn mở bài khi đủ sao. Không sửa teacher/weekly, không cấp bù tự động từ best_stars cũ; legacy 0 được nhận theo lượt hợp lệ mới. Tổng header/Top Vượt ải vẫn đọc ledger, hồ sơ hiển thị riêng sao đã nhận và sao tốt nhất.

Thi đấu tuần dùng cấu hình server cố định `hard-v1`/A–Z, tách cấu hình luyện của giáo viên. Canonical JS ở ranked.js được test bằng SQL config. Begin chụp kỳ thành viên vào ranked_class_entries (chỉ kỳ đang chơi); finish game_over được validator hiện có kiểm tra số đúng/sai/mất mạng/điểm/thời gian và thêm trần sinh chữ chuẩn, rồi wrapper lưu best cho user/lớp/tuần trong cùng transaction trước khi active_plays bị dọn. Không ghi từng phím; bằng chứng gồm UUID lượt, luật/bộ phím, counters, thời gian đạt, thời gian tham gia. Cơ chế này kiểm tra tính nhất quán của kết quả, không phải chống bot hoặc chứng thực bàn phím vật lý.

Tuần do server chấp nhận kết quả xác định trong Asia/Ho_Chi_Minh. class_week_scores một hàng/user/lớp/tuần, score cao nhất rồi tỷ lệ đúng chính xác (không làm tròn để so sánh), rồi đạt sớm, rồi UUID. Chỉ thành viên đang hoạt động cùng joined_at chụp lúc bắt đầu mới xuất hiện/được thưởng; trigger đổi joined_at khi vào lại. class_week_closures unique lớp/tuần kể cả không có winner đủ điều kiện; row locks/advisory lock chống chốt đồng thời, receipt weekly unique chống thưởng lại. Học sinh nhiều lớp được xét riêng. Xóa lớp cascade bằng chứng/closure/entry riêng lớp, giữ sao đã thưởng của tài khoản; xóa tài khoản cascade receipt và kết quả riêng.

`db/star_schedule.sql` cài pg_cron và job `zunimo-weekly-stars`: 17:05 UTC hằng ngày = 00:05 Việt Nam. Hàm chỉ chốt tuần đã đóng và truy hồi tất cả tuần còn thiếu có dữ liệu, chốt lại an toàn. Không chạy hàm chốt trên dữ liệu thật để thử; kiểm thử dùng PGlite/fixture riêng. Rollback UI không xóa sổ thưởng. API GET stars chỉ lấy tài khoản trong phiên; class_stars kiểm tra thành viên/admin trong RPC, không nhận userId hoặc số sao từ browser.

## Quyền lớp và Zunimo

Form Gửi bài cho lớp giữ nguyên component khi giáo viên quay lại từ hộp chọn file; không revalidate toàn bộ lớp theo focus/visibility của giáo viên. Học sinh vẫn kiểm tra lại quyền lớp khi quay lại; mọi API vẫn kiểm tra phiên/quyền hiện tại. Khi có sự kiện đổi phiên, App ẩn và khóa tương tác trong lúc bootstrap: cùng tài khoản giữ bản nháp, tài khoản khác tháo bản nháp theo user_id. Chọn/hủy/xóa file chỉ xử lý cục bộ; URL xem trước được thu hồi khi đổi file hoặc tháo form.

Áp dụng `supabase/migrations/20261113120051_class_post_requests.sql` (bản nguồn `db/class_post_requests.sql`) trước khi triển khai frontend/backend mới. RPC 7 tham số dùng requestId làm post_id, khóa lớp và đối chiếu nội dung/file khi gửi lại; RPC 6 tham số vẫn tương thích bản cũ. File đã upload thành công được giữ và dùng lại khi đăng lỗi; không xóa file khi chưa biết giao dịch đăng đã thành công hay chưa. File chưa gắn bài vẫn thuộc lớp, được dọn theo cơ chế xóa lớp hiện có. Khi đã gửi yêu cầu đăng, bản nháp được giữ nguyên để thử lại cùng mã, chỉ xóa sau phản hồi thành công. `node scripts/check-post-composer.mjs` kiểm tra Chrome 320/1440 px với API/Storage giả lập; `tests/classrooms.test.js` kiểm tra migration/RLS/idempotency bằng PGlite, không thay thế kiểm thử cạnh tranh nhiều kết nối hoặc Supabase thật.

Thương hiệu hiển thị Zunimo, định danh kỹ thuật và APP_ORIGIN giữ nguyên. RLS live đã kiểm tra: classes/members/posts/attachments dùng can_read_class, bucket private, không có policy trực tiếp storage.objects. Không cần migration. Mỗi lần tải tài liệu đi qua GET class_download: phiên HttpOnly, kiểm tra lớp hoạt động/thành viên và bài chưa gỡ, download Storage phía server rồi stream phản hồi private/no-store; không đưa signed URL ra client. Preview cũng kiểm tra quyền riêng, file tối đa 5 MB được stream để tránh giới hạn phản hồi buffer. Lần truy cập sau khi bỏ thành viên bị chặn; dữ liệu đã tải trước đó không thể thu hồi khỏi thiết bị. Link đã ký do bản cũ cấp có thể còn hiệu lực tối đa 5 phút sau khi phát hành, bản mới không cấp thêm.

## Phân trang quản trị và xóa học sinh

- Migration cộng thêm `db/admin_students.sql` chạy sau schema, classrooms, compact_results và keyboard_quest. Không thêm bảng/cột hồ sơ hay cột cho từng lớp. `tipy_students_page` chỉ service_role được gọi, dùng security invoker và giữ RLS hiện có.
- GET `students_page`: backend kiểm tra admin, page, search (tối đa 100 ký tự), classFilter (all/none/UUID), sort (asc/desc), rosterClass và membership (all/members/candidates). SQL lọc trên toàn bộ học sinh, cộng số giây thực từ player_game_stats, sắp xếp số + tên + UUID ổn định trước LIMIT 7; trả tổng, trang hợp lệ, các lớp đang hoạt động và tổng thống kê. Hai bảng không còn phụ thuộc danh sách 200 tài khoản. API students cũ chỉ giữ cho bộ chọn lịch sử tương thích.
- POST `student_delete` chỉ nhận UUID và confirmUsername; quyền lấy từ session, chặn tự xóa/admin và xác nhận sai. Khóa/Mở khóa vẫn là student_active, không bị thay bằng xóa. Khi sở hữu lớp/bài/file dùng chung, từ chối xóa để tránh mất nội dung của người khác; cần chuyển quyền sở hữu trước. Nếu Auth còn sở hữu tệp Storage, Auth có thể từ chối: không dọn file chung để bỏ chặn.
- Xóa thật gọi Auth admin.deleteUser(id,false) bằng client server. FK Auth → profiles → quan hệ lớp/nhân vật/lượt đang chơi/kết quả/tiến độ dùng ON DELETE CASCADE, nên thao tác xóa Auth sẽ xóa các hàng cá nhân trong cùng transaction. FK sở hữu classes/class_posts/class_attachments vẫn chặn xóa; không thay RLS hoặc xóa game/lớp/tài khoản khác. Token cũ không truy cập API vì session luôn đọc lại profile.
- Sau khi yêu cầu xóa, đọc lại Auth và profile song song: chỉ trả deleted=true nếu Auth báo user_not_found/404 và profile không còn. Mất phản hồi có thể gửi lại cùng UUID/tên xác nhận; trường hợp còn hồ sơ/Auth hoặc lỗi xác minh trả lỗi rõ, không giả thành công. Không thực hiện chuỗi xóa riêng lẻ từng bảng ở backend.
- Đã áp dụng migration trên dự án TIPY hiện có; chỉ kiểm tra đọc ở live. Test SQL dùng PGlite, Auth dùng mock và browser dùng tài khoản mô phỏng; không xóa tài khoản thật để thử nghiệm. Chạy `node scripts/check-admin-students.mjs` sau build để kiểm tra bộ lọc, phân trang, modal lỗi/thử lại, checkbox và thêm/bỏ thành viên ở 320/768/1440 px.

## Cập nhật lưu gọn và trang quản trị

- Trang quản trị riêng: `/admin`. Tốc độ rơi, khoảng xuất hiện và mật độ chữ của từng độ khó dùng ô số có nhãn, không cần sửa JSON.
- Luật Chữ rơi: tối đa 5 lần sai; sai lần thứ 6 kết thúc dù còn mạng. Hỗ trợ A–Z, 0–9 và `; ' , . /`, kể cả phím số bên phải.
- Chạy `db/schema.sql` rồi `db/compact_results.sql` khi dựng dự án mới. Database hiện tại đã được nâng cấp bằng file thứ hai.
- `player_game_stats` có đúng một hàng/học sinh/game với tối đa hai snapshot kết quả cao nhất và gần nhất, tổng thời gian và tổng lượt cộng dồn.
- `active_plays` tái sử dụng một hàng/học sinh/game. Khi lượt kết thúc, dữ liệu chi tiết ở hàng tạm được dọn; chỉ hai snapshot hoàn tất được giữ ở stats. Gửi lại heartbeat/kết quả không cộng trùng thời gian. Hai RPC dùng khóa hàng và transaction để giữ kết quả/tổng thời gian nhất quán.
- `play_history` cũ không bị xóa: được giữ làm bản dữ liệu trước chuyển đổi và không được backend mới ghi thêm. Kiểm tra lúc chuyển đổi: tổng 4.178 giây được giữ nguyên trong 8 bản tổng hợp học sinh/game. Từ bản này, số hàng lưu mới không tăng theo số lượt chơi.
- Thời gian là thời gian game thực chạy, loại đếm ngược và tạm dừng; không phải thời gian trang web mở. Độ chính xác đến giây, heartbeat 10 giây; mất kết nối/đóng cưỡng bức vẫn có giới hạn best-effort.

## Cấu trúc

Xóa vĩnh viễn lớp: `db/class_delete.sql` bổ sung receipt `class_deletions` (RLS, chỉ service_role) và RPC transaction kiểm tra admin đang hoạt động, tên chính xác, lớp đã lưu trữ. Xóa attachment → post → membership → class; không đụng tài khoản/nhân vật/kết quả. Schema live ngày 11/11/2026 chưa có bình luận. RPC từ chối quan hệ tệp chéo lớp. Tệp/preview trong namespace lớp được lưu vào receipt trước khi xóa DB; bỏ qua tệp còn tham chiếu trong attachment/link/nội dung lớp khác. Backend dọn tối đa 100 tệp/lần bằng Storage API, chỉ ack khi thành công; retry cùng class/name an toàn, receipt hoàn tất giữ để chống gửi lại. Admin thấy công việc dọn dở qua `class_deletions`, kể cả sau reload. Nếu thêm bảng bình luận hoặc chỗ tham chiếu tệp mới, phải bổ sung RPC trước khi bật xóa cho dữ liệu đó.

File SQL Server gốc được chuyển thành `db/schema.sql` cho PostgreSQL. Ba bảng nghiệp vụ giữ quan hệ tài khoản → lịch sử ← game, không sao chép tên người/tên game vào lịch sử và không lưu tổng điểm vào hồ sơ.

- `auth.users`: mật khẩu và phiên do Supabase Auth quản lý.
- `profiles`: tên đăng nhập, tên hiển thị, role, trạng thái hoạt động; không có cột mật khẩu.
- `games`: mã ổn định, tên, mã bộ xử lý, trạng thái, cấu hình JSON riêng từng game.
- `play_history`: một hàng cho một lượt, điểm, thời gian thực chơi, kết quả và chỉ số game. `metrics` chứa thông số riêng và bản chụp cấu hình của lượt đó.
- `tipy_private.auth_limits`: giới hạn yêu cầu đăng nhập/đăng ký, dùng HMAC thay địa chỉ IP rõ.

## Các biến máy chủ

Chỉ nhập trong Vercel Environment Variables, loại Secret, Production. Không đặt tiền tố `VITE_`, không commit giá trị.

| Biến                        | Ý nghĩa                                                         |
| --------------------------- | --------------------------------------------------------------- |
| SUPABASE_URL                | Địa chỉ dự án TIPY                                              |
| SUPABASE_SERVICE_ROLE_KEY   | Secret/service_role key, chỉ ở server                           |
| TIPY_AUTH_SECRET            | Chuỗi ngẫu nhiên tối thiểu 32 ký tự, giữ cố định và lưu an toàn |
| TIPY_ADMIN_INITIAL_PASSWORD | Mật khẩu khởi tạo admin do chủ web nhập riêng                   |
| APP_ORIGIN                  | Origin chính thức; mặc định https://tipys.vercel.app            |

Admin được khởi tạo trong lần đăng nhập `admin` đầu tiên nếu mật khẩu khớp biến khởi tạo. Không có mật khẩu admin viết sẵn trong SQL, mã React hoặc repository. Sau khi admin được tạo, có thể gỡ biến mật khẩu khởi tạo; tài khoản vẫn đăng nhập bình thường.

Để dùng backend tên đăng nhập riêng, tắt public email sign-up trong Supabase Authentication. Backend dùng Admin API tạo học sinh và xác nhận email kỹ thuật; các em không cần địa chỉ email hoặc mã xác minh. Không dùng lại dự án này cho ứng dụng khác có quy trình Auth khác vì trigger hồ sơ yêu cầu username/full_name.

## Mật khẩu/PIN cho học sinh

Chấp nhận mọi mật khẩu không rỗng, không yêu cầu chữ hoa, số/ký tự đặc biệt hay độ dài tối thiểu. Giới hạn kích thước request và 1.024 byte cho ô mật khẩu chỉ chống dữ liệu quá lớn.

Server dùng HMAC-SHA256 với `TIPY_AUTH_SECRET` để tạo credential gửi tới Supabase Auth. Supabase tiếp tục tự băm và quản lý credential đó. Cách này cho phép PIN ngắn mà không đổi chính sách toàn cục của Auth hoặc lưu mật khẩu gốc. PIN ngắn vẫn dễ đoán; server giới hạn đăng nhập theo tài khoản và nguồn yêu cầu. Không đổi TIPY_AUTH_SECRET tùy tiện: đổi khóa này sẽ làm credential của các tài khoản cũ không còn khớp.

## API cùng origin

`GET /api/tipy?action=bootstrap|history|students`

`POST /api/tipy` với JSON và trường action:

- login/signup/logout
- start: bắt đầu lượt, user lấy từ phiên, không tin userId từ client
- progress: lưu định kỳ, kết thúc hoặc quit; kiểm tra điểm, chỉ số, thời gian và chủ sở hữu
- student_active: admin khóa/mở học sinh, không đổi vai trò từ frontend
- save_game: admin chỉnh/thêm metadata và cấu hình game

Cookie phiên HttpOnly, Secure trên production và SameSite=Lax; POST kiểm tra origin và JSON. Không trả access/refresh token cho mã React. Các endpoint quản trị kiểm tra hồ sơ/role hiện tại từ DB mỗi lần gọi; không tin role trong user_metadata.

RLS bật trên mọi bảng nghiệp vụ; học sinh chỉ đọc hồ sơ/lịch sử của mình; admin đọc tất cả. Client không được ghi trực tiếp các bảng. Mọi thao tác ghi đi qua backend có kiểm tra quyền. Các SECURITY DEFINER chỉ dùng cho trigger Auth và lookup RLS, đặt trong schema riêng, khóa search_path và thu hồi EXECUTE mặc định.

## Lượt chơi và cấu hình

Khách vẫn chơi được. Khi đăng nhập, mỗi lượt mới tạo history; lưu heartbeat mỗi 10 giây thời gian chơi, kết thúc lưu game_over, rời màn chơi lưu quit. Pagehide dùng sendBeacon best effort; nếu trình duyệt bị tắt cưỡng bức/mất mạng, hàng có thể còn in_progress. Không hứa lưu tuyệt đối lúc đóng trình duyệt.

Điểm Chữ rơi phải bằng số chữ đúng × 10; thời gian không vượt thời gian máy chủ; kết quả game_over cần đủ ba lần bỏ lỡ. Đây là kiểm tra tính hợp lệ, không phải hệ thống chống gian lận cho thi đấu có thưởng.

Admin thay cấu hình Chữ rơi trong Quản lý game. Thay đổi áp dụng cho lượt mới; lượt đang chơi giữ bản chụp cũ. Thêm game mới vào games và thêm bộ xử lý tương ứng trong React; API và lịch sử đã dùng chung, không cần tạo bảng lịch sử mới.

## Kiểm thử

`npm run build` rồi `npm test`.

Ngoài kiểm thử UI và game, PGlite chạy SQL bằng PostgreSQL thực trong môi trường thử với auth schema/roles mô phỏng. Kiểm tra idempotence, constraint, RLS, không tự nâng quyền, không đọc lịch sử người khác, và khóa tên admin. Đây không thay cho thử đăng nhập/session thực trên Supabase sau khi nhập biến môi trường.

Mã UI và SQL chỉ là một phần hoàn tất; cần lưu biến, triển khai và xác minh đăng ký/đăng nhập thật trước khi báo backend hoạt động.

## Portal / classroom migration

`db/classrooms.sql` adds five tables and a private Storage bucket: classes, class_members, student_avatars, class_posts, class_attachments. Applied successfully to project pjzsszjcymcfyamycidx. It contains no DROP, DELETE or TRUNCATE. Existing game/account/result data remains intact.

API classroom actions are authenticated. Every membership-gated action checks the database, and all administration actions require the DB admin role. Signed file downloads last 300 seconds; no public bucket. Full maintenance details: [ARCHITECTURE.md](ARCHITECTURE.md).

## MVP Bé chinh phục bàn phím

- Engine/game_code: keyboard_quest; màn hình tải riêng tại #typing/quest trong mục Gõ chữ. Dùng chung tài khoản, cookie, âm thanh và thống kê hiện có.
- Nội dung có phiên bản ở src/features/keyboard-quest/curriculum.js: 30 màn và 9 chủ đề, mỗi chủ đề 10 từ. Tám mã bài MVP được giữ nguyên; ba bài trải nghiệm vẫn mở sẵn. Telex dùng bộ gõ của thiết bị, không tự chuyển as thành á khi máy chưa bật bộ gõ.
- Sau schema hiện có, chỉ chạy db/keyboard_quest.sql. Migration thêm player_lesson_progress (một hàng/người/game/bài), hai RPC chỉ service_role được gọi và bản ghi game tắt mặc định. Không chạy lại schema gốc trên database đang dùng. Đã đối chiếu schema live trước khi bổ sung.
- GET quest_progress trả tiến độ của phiên hiện tại. POST start nhận gameCode, stageNumber, lessonId, kiểm tra điều kiện mở khóa. POST quest_finish kiểm tra chủ lượt, bài, câu trả lời, lỗi và thời gian; backend tự tính sao và độ chính xác. RPC ghi kết thúc lượt + tổng thời gian + tiến độ trong một transaction, cùng thứ tự khóa với RPC cũ. Gửi lại cùng lượt không cộng trùng. POST progress không được hoàn thành bài học.
- quest_reset đã ngừng phục vụ (404 khi đã đăng nhập); không còn nút xóa tiến độ. RPC SQL bảo trì giữ nguyên chỉ service_role để tương thích migration cũ. RLS vẫn giới hạn đọc theo quyền và chặn client ghi trực tiếp.
- Khách chỉ lưu bản chơi thử cục bộ, không tự gộp vào tài khoản. Không lưu chuỗi nhập sai tự do hoặc từng lần bấm phím. Sai dấu chỉ phân loại khi quan sát được khác biệt dấu, không suy đoán chuỗi Telex đã gõ.
- Heartbeat 10 giây, dừng đồng hồ khi tạm dừng/ẩn trang/mở dialog. Đóng cưỡng bức có thể mất tối đa khoảng heartbeat chưa gửi; không phải nhật ký kiểm chứng chống gian lận.
- Rollout: giữ game tắt đến khi frontend/backend mới được triển khai và kiểm tra đăng nhập thật. Sau đó admin bật game hiện có. Rollback: tắt game và quay về deployment trước, giữ bảng tiến độ để phục hồi.

## Bản mở rộng sau MVP

- Không có migration bổ sung: tiến độ tối đa 39 hàng/người/game (30 màn + 9 chủ đề) dùng cùng bảng/RPC hiện tại. Các mã bài và item MVP không đổi, curriculum_version vẫn 1 vì nội dung cũ giữ nguyên; lesson_id mới là phần bổ sung. Thư viện yêu cầu hoàn thành đủ 30 màn.
- Bài ôn chỉ đổi thứ tự các item cố định, xen kẽ nội dung từng sai với nội dung khác. Backend kiểm tra đủ tập ID duy nhất, câu trả lời và loại lỗi theo từng item; không tin thứ tự, sao hay xu gửi lên từ client.
- Hồ sơ lấy số đúng/sai, thời gian và lần luyện gần nhất từ các hàng tổng hợp; chỉ hiện tối đa 5 bài gần đây, không dựng nhật ký từng lần bấm. Reset xóa các tổng hợp bài nhưng vẫn giữ tổng thời gian tài khoản ở player_game_stats.
- Kho báu, sticker và xu riêng của module đã bỏ. Nhân vật vẫn thay trong Tài khoản qua avatar_save hiện có. Huy hiệu học tập vẫn suy ra từ tiến độ.
- Đua xe một mình dùng cùng bài học/chấm điểm, không đối thủ công khai hoặc đồng hồ đếm ngược. Tốc độ ký tự/phút chỉ tham khảo. Nghe mẫu dùng giọng tiếng Việt sẵn trên thiết bị; khi không có giọng, UI giải thích và vẫn có gợi ý chữ.
- GET quest_class_report chỉ admin, kiểm tra lớp đang mở trước truy vấn roster hiện tại. Một truy vấn nhúng tiến độ theo từng thành viên tránh N+1 và giới hạn hàng cấp gốc; báo cáo tối đa 300 thành viên theo giới hạn lớp hiện có, chỉ tải khi bấm xem/làm mới. Không trả tiến độ người ngoài lớp hoặc dữ liệu game khác.
- Gói bài học/thư viện và báo cáo tải riêng; không thêm ảnh mạng, quảng cáo, thư viện hay thông tin cá nhân thật. Chứng nhận chỉ xuất hiện sau đủ 30 màn và có thể in ngay từ trình duyệt.

## Điểm chung toàn website

**Đã thay bằng Sao của bạn:** API `points` đã ngừng; mô tả dưới đây là thiết kế cũ, không được dùng để cộng điểm vào sao. Tổng hiện tại lấy từ `star_rewards` qua `tipy_star_total`: SUM(amount − reset_amount), gồm bài học (tối đa 3/bài theo phần nâng mức), thưởng tuần đã chốt và sao giáo viên tặng. Bảng sao lớp dùng đúng tổng này; điểm Chữ rơi · Khó giữ riêng.

GET points đọc đúng tài khoản của phiên (kể cả admin), dùng hai truy vấn độc lập chạy song song. Hàm thuần src/game/points.js cộng điểm cao nhất mỗi game, bỏ snapshot keyboard_quest vì đó là accuracy, rồi cộng 10 điểm mỗi sao tốt nhất của bài hợp lệ. Không ghi thêm bảng, không thay dữ liệu cũ, không cộng lại khi retry/replay. Bản ghi game/bài trùng được gộp theo mã trước khi tính.

Top lớp dùng cùng hàm và chỉ nhận các thành viên đã được kiểm tra quyền. Dữ liệu sao nhúng trong truy vấn roster hiện có, không thêm truy vấn từng học sinh. AccountPoints nhận sự kiện sau lưu thành công, hủy cập nhật khi đổi tài khoản, không hiển thị 0 giả khi API lỗi. Cache lớp được xóa khi điểm thay đổi. Store và ledger chi tiêu chưa thuộc phạm vi này.

## Bản đồ chọn thế giới

WorldMap hiển thị ảnh đảo với năm vùng bấm thật; tọa độ phần trăm và ảnh nằm trong `features/keyboard-quest/adventure.js`. Chi tiết màn mở Modal chung, sau đó mới mount danh sách bài. AdventureScene chỉ tải nền/nhân vật của màn đang xem, không đổi avatar tài khoản. MapGuide chỉ tải sprite khi vào vùng cuộn. Danh sách màn dùng cùng dữ liệu bài và `isUnlocked`, không thêm API hoặc thay dữ liệu/điểm/điều kiện mở khóa. LessonPlayer cung cấp điều hướng qua ref để chờ hàng đợi quit hiện có; header khóa khi bắt đầu hoặc đang lưu kết quả. Không đổi engine, IME, session hay schema Supabase.

## Avatar ảnh dùng chung

Chạy db/character_avatars.sql sau classrooms.sql trên database hiện có. Migration chuyển CHECK/default và 12 mã cũ sang icon_01–icon_36, không thêm bảng/cột hay xóa dữ liệu khác. Giữ nguyên RLS và API avatar/avatar_save: chỉ phiên hiện tại được ghi, mã phải thuộc danh mục chung. Giữ cột animal và metadata phụ kiện/màu để tương thích dữ liệu cũ.

CHECK vẫn chấp nhận 12 mã cũ để tab đang mở và deployment cũ còn ghi được trong lúc chuyển đổi/rollback. API mới chỉ cho chọn/lưu 36 mã ảnh; mọi nơi đọc dùng cùng ánh xạ nên không hiện lại emoji.

## Xem lịch sử học sinh trong quản trị

GET `history&userId=<UUID học sinh>` dùng lại service history và player_game_stats. Backend kiểm tra admin trước mọi truy vấn, kiểm tra UUID và hồ sơ có role student, rồi lọc stats theo đúng user_id đó. Học sinh gửi userId (kể cả giả role trong query) nhận 403; GET history không tham số vẫn chỉ trả dữ liệu của chính học sinh để tương thích API cũ. Admin không truyền userId vẫn giữ khả năng đọc tổng hợp trước đây, nhưng giao diện mới luôn yêu cầu chọn học sinh.

Không migration, không ghi thêm lịch sử hay đổi RPC ghi kết quả. Tối đa 200 bản tổng hợp/game trong lần đọc theo giới hạn sẵn có; mỗi game có cao nhất/gần nhất, trùng play_id chỉ một dòng. Tổng luyện và tổng lượt lấy từ bản tổng hợp, không cộng hai snapshot thành tổng thời gian. Keyboard Quest lưu score snapshot là accuracy nên bảng hiển thị %. Danh sách chọn học sinh vẫn dùng API students (tối đa 200 tài khoản theo giới hạn hiện tại).

## Giáo viên đặt lại kết quả và tặng sao

`db/student_actions.sql` bổ sung `student_admin_actions` (biên nhận chống gửi trùng), nguồn thưởng `teacher`, cột người tặng/lời nhắn và kiểu integer cho số sao. RLS bật, không có quyền bảng/RPC cho anon/authenticated. Chỉ backend service_role gọi RPC; cả service JavaScript và SQL xác minh phiên có role admin (giáo viên hiện tại).

- POST `student_reset`: userId/gameId/requestId UUID, confirm đúng `accept`. `tipy_student_reset` khóa cùng hàng thống kê như begin/save/finish; xóa lượt cũ, tiến độ, lịch sử cũ và biên nhận sao bài học đúng game. Xóa kết quả tuần chưa chốt nếu đặt lại Chữ rơi, phối hợp cùng khóa class/tuần của cron. Giữ bằng chứng và thưởng tuần đã chốt, quà tặng, thời gian tích lũy, dữ liệu khác. Tổng lượt/snapshots của game về đầu; bài học được nhận lại theo phần tăng thêm, tối đa 3 sao/bài. UUID lượt bị xóa không thể ghi lại tiến độ.
- POST `star_gift`: userId/requestId UUID, amount là số nguyên dương trong giới hạn PostgreSQL integer, message tùy chọn tối đa 240 ký tự. `tipy_teacher_gift` ghi ledger người tặng, người nhận, số sao, thời điểm, lời nhắn. Tổng là SUM ledger, không có bộ đếm rời.
- Hai RPC ghi thay đổi và biên nhận trong cùng transaction, khóa theo requestId. Thử lại cùng requestId/payload trả kết quả cũ, không sửa dữ liệu lần nữa; đổi payload phải mở thao tác mới. Client giữ requestId khi mạng lỗi, chặn gửi trùng/đóng modal khi đang xử lý. Không tự gọi hai thao tác này trên dữ liệu thật để thử nghiệm.
- `class_stars` bổ sung memberCount sau khi kiểm tra quyền, giúp giao diện phân biệt lớp trống với chưa có thành tích. Lỗi API luôn có thông báo thử lại. Hướng dẫn thay nút làm mới; cơ chế nạp lại sau thao tác/đổi lớp vẫn giữ.

## Reset số dư sao và bảng sao lớp

Migration `supabase/migrations/20261113080419_student_star_balance_reset.sql` chạy sau `db/admin_students.sql`, `db/student_actions.sql`, `db/lesson_star_upgrades.sql`. Chỉ thêm cấu trúc/hàm; việc cài migration không tặng hoặc reset sao thật. Đã kiểm thử trên PGlite riêng và áp dụng vào Supabase `tipy-stem` (`pjzsszjcymcfyamycidx`) ngày 13/11/2026, lịch sử version `20261113080419`. Kiểm tra sau cài: tổng sao khớp ledger, không có số dư bị reset; hàm reset chỉ service_role được gọi, không SECURITY DEFINER.

- POST `star_reset` dùng userId/requestId UUID và confirm chính xác `accept`; chỉ admin hiện có. `tipy_reset_stars` đặt reset_amount=amount trên các nguồn đã nhận, giữ amount/unique nguồn/play_id và toàn bộ tiến độ/kết quả. Các lần nâng mức bài học tiếp tục UPSERT amount; phần tăng sau reset trở thành số dư mới. Không cấp bù sao từ best_stars.
- Biên nhận `student_admin_actions` action `stars_reset` giữ actor_id/user_id/created_at và response.before (từng nguồn, tổng), response.afterStars=0/resetAt. Tra cứu qua SQL quản trị, ví dụ `select actor_id,user_id,created_at,response from public.student_admin_actions where user_id='<UUID học sinh>' and action='stars_reset' order by created_at desc limit 20;`. Giữ nguyên các dòng quà tặng và thưởng tuần.
- Khóa transaction theo requestId rồi `star-balance:<userId>` cho tặng/reset. Trigger BEFORE INSERT của ledger bao phủ cả thưởng tuần và UPSERT bài học, trước khóa dòng thưởng. Reset game cũ giữ thứ tự stats → tuần → số dư; reset Chữ rơi cũ và cron dùng chung khóa `star-settlement` để không đảo khóa qua nhiều tuần. Biên nhận và thay đổi cùng transaction; thử lại không ghi lần nữa và trả tổng hiện tại, giữ số dư phát sinh sau lần đầu.
- `tipy_class_star_board` tổng hợp cả ba nguồn có trừ reset; sao tặng cũ được tính từ ledger, không backfill thưởng. `tipy_students_page` bổ sung tổng sao chỉ cho tối đa 7 hàng của trang hiện tại; giữ bộ lọc/sort/phân trang backend. Không có request hoặc RPC theo từng hàng.
- Một lần tặng/reset hợp lệ gửi một POST, trả số dư để vá hàng đang xem, không nạp lại danh sách/lịch sử. Sự kiện `tipy-points-changed` xóa cache API và cập nhật tài khoản đúng user; bảng lớp đang mount chỉ nạp lại bảng liên quan. Storage event thông báo tab khác, focus/visibility làm mới khi quay lại; listener ở component được dọn khi rời trang.
- Kiểm tra: `node --test tests/star-balance-reset.test.js`, `npm run build`, `node scripts/check-star-balance.mjs` (Chrome). Kịch bản Network dùng handler API thật + SQL PGlite riêng, chặn route localhost; không gọi Supabase thật. PGlite chỉ có một kết nối, không chứng minh khóa cạnh tranh giữa nhiều kết nối PostgreSQL.

Migration 20261119141302_assessment_auto_finish.sql thêm biên nhận start theo (user_id,request_id), metadata bài/lượt còn lại trong cùng response start và danh sách đã phân trang. Giữ RLS/EXECUTE chỉ service_role, tái kiểm tra quyền và deadline cả khi phát lại biên nhận. Đã kiểm thử bằng SQL PGlite riêng; áp dụng vào Supabase tipy-stem (pjzsszjcymcfyamycidx) ngày 19/11/2026, version 20261119141302.


## Vệ binh bàn phím · phát hành 21/11/2026

- Game/engine `keyboard_guard`, đường dẫn `/#typing/guard`, thứ ba trong `/#typing`.
- Schema hiện có đủ: cấu hình v3 trong `games.config`, seed DML `db/keyboard_guard.sql`
  với ON CONFLICT DO NOTHING; không migration, không sửa hai game cũ hoặc dữ liệu người dùng.
- GET `guard_config` đọc đúng hàng đang mở; POST `save_game` xác minh Admin từ profile
  hiện tại rồi validate kích thước, ba màn/ba đợt, speed/FPS/tổng/cap/khoảng sinh.
  Anon/authenticated không có quyền UPDATE trực tiếp; giữ RLS games sẵn có.
- Đọc cấu hình một lần lúc bắt đầu/retry; mọi animation/phím/va chạm tại máy.
  Mở/đóng cài đặt dùng state, Lưu một POST. Lượt hiện tại giữ snapshot sâu.
- Chưa lưu lịch sử hoặc cấp thưởng game này. `start` chặn keyboard_guard, không tạo
  player_game_stats/active_plays hay thêm điểm/sao vào tài khoản bằng client tự gửi.
- Rollout: seed hàng tắt, triển khai đúng commit, chờ READY, bật riêng keyboard_guard,
  kiểm tra catalog/config/tài nguyên production. Rollback tắt riêng hàng và quay bản trước.
### Bài kiểm tra Vệ binh bàn phím (21/11/2026)

- Dùng chung assessment API, RLS, người nhận, lịch, biên nhận start/submit, snapshot từng lượt và kết quả tốt nhất. Không tạo bảng từ vựng, tài khoản, lịch sử riêng hoặc thưởng sao.
- `selection.guard.ids` tham chiếu TEST_CONTENT. Backend tạo snapshot nội dung thật và cấu hình từ `games.config` tại lúc lưu; bài đã gửi giữ quy tắc bất biến. Học sinh không cần mở khóa chủ đề tự do để làm nội dung được giao.
- Cấu hình riêng: 1–3 đợt, tối đa 100 mục tiêu/bài, tốc độ 50–300%/đợt, tuần tự/ngẫu nhiên, cho lặp/không lặp, điểm đạt và hoàn thành tốt. Không lặp tính số từ khác nhau, không tính trùng ID cùng chữ. Space ánh xạ thành dấu cách khi chơi.
- Adapter chạy cùng engine với bước 1/60 giây và seed theo attempt_id. Bằng chứng là tick và thay đổi chuỗi nhập (gồm composition/IME). Backend tái dựng lượt, tính điểm/độ chính xác/số phá và điều kiện kết thúc; bỏ số tổng do browser khai. Giới hạn 12000 sự kiện, 864000 tick (tối đa 4 giờ, đủ cho 100 mục tiêu ở tốc độ thấp), giữ giới hạn HTTP hiện có.
- Trong lượt chỉ giữ bản thiết bị theo tài khoản/bài/lượt. Bài luôn mở không ghi giữa lượt; bài có lịch giữ lô bằng chứng 30 giây đang có để server chốt hết hạn. Kết thúc tự submit một yêu cầu; mất phản hồi thử lại cùng requestId. Xem thử người tạo không gọi start/submit hoặc lưu kết quả.
- `db/guard_assessments.sql` mở giới hạn 3 phần và bổ sung game_titles trong cùng truy vấn danh sách, trạng thái kết quả guard/timeout. Không cập nhật/xóa kết quả cũ. EXECUTE vẫn chỉ service_role; phạm vi lớp hiện tại giữ nguyên.
- Kiểm thử: `node --test tests/guard-assessments.test.js`, `node scripts/check-guard-assessments.mjs` (SQL thử cô lập), hồi quy `node scripts/check-assessment-autosave.mjs`.

Migration áp dụng tại Supabase tipy-stem (pjzsszjcymcfyamycidx): `20261121115350_guard_assessments.sql`. Không thêm bảng, không thay đổi dữ liệu học sinh hoặc sao.

### Local 27/11/2026 — guard confirmation/IME

JSON games.config v3 nhận confirmationMode auto|enter (thiếu mặc định enter khi dựng lượt chơi tự do), lưu bằng save_game và quyền Admin hiện có; không cần schema/migration. selection.guard giữ lựa chọn riêng; server tạo section.config.inputRulesVersion=2. Lượt cũ replay inputRulesVersion=1; biên nhận kiểu 3 áp dụng sửa nhập từ tick đó trở đi, không viết lại prefix cũ. Bằng chứng Enter kiểu 2 được backend tái dựng để tính độ chính xác theo số xác nhận. Các bảng, RPC, RLS, lịch, số lượt, idempotency và thưởng giữ nguyên. Chưa áp dụng cấu hình hoặc migration lên Supabase trong bản local này.
