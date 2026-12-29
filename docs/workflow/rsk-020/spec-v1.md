# React Strudel Kit · Ổn định 0.2.0 và mở ví dụ trong Playground

**Đặc tả v1 · 2026-12-29 · Mốc đối chiếu `4ad175d`**

Phạm vi lấy từ danh sách ưu tiên RSK-001 đến RSK-010 trong cuộc trao đổi review.
Áp dụng cho thư viện, tài liệu và Playground hiện có. Source là `0.2.0-m0.1`,
trong khi lệnh cài npm mặc định đang nhận `0.1.1`.

## Vấn đề và kết quả mong muốn

- Người tích hợp React cần Stop có hiệu lực ngay, Play mới có thể phục hồi sau
  thao tác cũ bị treo, và việc chuẩn bị sample có giới hạn tài nguyên rõ ràng.
- Người học cần biết API nào dùng được với phiên bản đã cài, nghe thay đổi âm
  lượng trên âm đang ngân và mở đúng ví dụ đang nghe để sửa tiếp mà vẫn giữ bản nháp.
- Người bảo trì cần kiểm tra đúng gói phân phối trên Windows và CI, phân biệt
  kết quả đo tự động với trải nghiệm trên thiết bị thật trước khi phát hành.

## Hành vi và tiêu chí nghiệm thu

### Môi trường phát triển và gói phân phối (RSK-001, RSK-004)

- Xử lý các cảnh báo đã ghi nhận ở Vite, cross-spawn, parse5 và các công cụ
  liên quan. Đối chiếu cả hai báo cáo npm audit đầy đủ và bỏ devDependencies.
  Không còn cảnh báo đã nêu và không phát sinh cảnh báo production. CI báo lỗi
  khi xuất hiện mức high hoặc critical. Ghi nhận phiên bản Node phù hợp tài liệu
  khi xác minh, giữ nguyên các phiên bản Strudel đã ghim.
- Cùng lệnh `npm run test:package` chạy trên Windows và Linux, thoát thành công,
  không cần sửa tạm. Hai ứng dụng React 18 và 19 cài đúng tarball, không dùng
  liên kết workspace. Kiểm tra cả bundler và NodeNext, ví dụ README trong gói,
  build và Play/Update/Stop/unmount. LF và CRLF đều nhận đủ 3 ví dụ hiện tại.
  Phải báo lỗi nếu bỏ sót ví dụ. Dọn thư mục tạm sau khi thành công, giữ bằng
  chứng cần thiết khi thất bại. Không đưa tài liệu nội bộ vào npm.

### Playback và sample (RSK-002, RSK-003)

- Khi prepare của Play hoặc Update chưa hoàn tất, Stop làm im output và vô
  hiệu yêu cầu cũ. Lần Play tiếp theo phải có thể phát dù prepare cũ không
  bao giờ trả về. Kiểm thử với promise bị giữ, sau đó cho tác vụ cũ thành công
  hoặc thất bại muộn. Cả hai trường hợp không được thay pattern, trạng thái,
  lỗi hoặc output của lần mới. Kiểm tra thêm interruption và unmount cuối.
- Giữ một transport dùng chung, chỉ phát sau thao tác chủ động. Không chạy hai
  thao tác có thể ghi đè nhau trên cùng scheduler thiếu cơ chế cô lập.
  Giữ hành vi update khi đang phát và không tự phát lại sau interruption.
- Giữ tối đa 64 ID, 16 MiB dữ liệu encoded mỗi asset. Từ chối sớm khi header
  vượt hạn mức. Với stream thiếu hoặc khai sai kích thước, dừng đọc ngay khi
  phát hiện vượt mức và không decode. Kiểm thử bằng stream có đếm số lần đọc.
- Giới hạn đồng thời và ngân sách bộ nhớ chung cho các lần chuẩn bị, ghi rõ
  mức áp dụng cùng cách tính cho dữ liệu encoded và decoded. Kiểm tra batch
  chồng nhau, thử lại sau lỗi và thu hồi tài nguyên khi từ chối. Không hứa
  giới hạn bộ nhớ đỉnh bên trong bộ giải mã của trình duyệt. Giữ dùng chung
  yêu cầu trùng, abort chỉ hủy việc chờ của caller, không tự phát audio.

### Kiểm chứng audio và ứng viên phát hành (RSK-005, RSK-006, RSK-009)

- Có phép thử lặp lại được trong 60 phút, xen kẽ Play/Stop, đổi pattern và
  volume ramp. Ghi thời điểm, trình duyệt, commit, số vòng, context, output
  đang nối, lỗi và xu hướng bộ nhớ nếu đo được. Sau Stop không nghe lại âm cũ,
  không tích lũy output đang nối hoặc tạo thêm realtime context qua các vòng.
  Báo rõ phép đo không khả dụng và điều tra tăng trưởng kéo dài.
- Ghi ma trận Chromium, Firefox, WebKit và kiểm tra thật trên Safari, iOS,
  Android. Bao gồm Play đầu tiên, Stop, thay đổi trực tiếp, sleep/lock,
  đổi thiết bị âm thanh, phục hồi bằng thao tác mới và nghe âm ngân khi đổi
  volume. Phân biệt WebKit tự động với Safari thật. Đánh dấu chưa kiểm chứng
  nếu thiếu thiết bị. Không mở rộng cam kết hỗ trợ khi chưa có bằng chứng.
- Chuẩn bị bản thử 0.2.0 theo [kế hoạch phát hành](../../release-0.2.0.md).
  Xác minh version chưa dùng, lockfile, README, CHANGELOG, danh sách file,
  mã nguồn sạch, SHA, integrity và kết quả kiểm thử đúng tarball. Ghi rõ
  điều kiện còn thiếu. Khi được yêu cầu phát hành riêng, dùng đúng tarball
  đã kiểm thử với tag `next`, kiểm tra lại registry và giữ nguyên `latest`.

### Website và Playground (RSK-007, RSK-008, RSK-010)

- API reference phân biệt stable với bản thử, mô tả masterVolume,
  setMasterVolume, audioState, interruptionCount, getAudioClock và prepareAssets.
  Có ví dụ từ nguồn chạy thật, giới hạn, cách xử lý lỗi và kiểm tra tự động
  khi public API thay đổi. Không giới thiệu API chưa phát hành như đã có ở latest.
- Master volume của Mixer điều khiển đầu ra qua hook, không dựng lại pattern
  khi chỉ đổi volume, không nhân gain hai lần. Giữ điều khiển từng track riêng.
  Kiểm tra thay đổi trước Play, khi âm ngân, khi chuyển Mixer/Editor/Docs và
  sau interruption. Hiển thị khi cần Play lại hoặc reload do context đã đóng.
- Với ví dụ có pattern chạy được ở Learn, Cookbook và Examples, “Open in
  Playground” mở Code editor với đúng Strudel output theo tham số hiện tại.
  Không tự chạy code, không ghi đè bản nháp đang lưu. Người dùng có thể quay
  lại bản nháp. Kiểm tra bằng bàn phím, cả khi localStorage không khả dụng.
  Không chuyển JSX hoặc đoạn code thiếu ngữ cảnh thành pattern.
- Giữ URL, SEO, prerender, giao diện tiếng Anh và quy ước code nguồn của repo.
  Kiểm tra 375, 768 và 1440 px, không tràn ngang, đổi trang dừng phát.

## Bằng chứng và ranh giới

Chạy các phép thử liên quan sau từng thay đổi. Ở mốc ứng viên, chạy lint,
typecheck, unit, build, E2E, kiểm thử tarball và audit. Gắn kết quả với đúng
revision. Không tính mô phỏng là xác minh thiết bị thật.

Không bao gồm sản phẩm mới, tài khoản, kho preset, chia sẻ code qua URL,
pause/seek, crossfade, export audio, dịch website hoặc phát hành stable.
Không tự đăng issue, push, merge hay publish npm từ việc duyệt đặc tả này.
