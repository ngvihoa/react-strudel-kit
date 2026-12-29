# Kiểm chứng react-strudel-kit 0.2.0-rc.0

Ngày 2026-12-29 · Bản thử cục bộ, chưa phát hành. Nguồn ứng viên là commit
`ed5845471161f4b52f586320bfee58bf394be495` từ cây làm việc sạch.

## Gói đã kiểm tra

- `artifacts/react-strudel-kit-0.2.0-rc.0.tgz` gồm 54 file, 77.412 byte.
- Integrity `sha512-pjTX4R7RCuqoGNROOFKPolEl8fB1wM/6FMdX/3qJjYkj0C43OAx40+vLSetje22snXEIjuAftyx2gcLfmvv7rg==`.
- Node 24.15.0, npm 10.8.2, TypeScript 6.0.3, Vite 8.4.6 trên Windows.
- `npm run test:package` đạt với React 18.3.1 và 19.3.0. Kiểm tra bundler,
  NodeNext, ba ví dụ README, build, playback, graph đầu ra, sample và cleanup.
  Đã đối chiếu README, CHANGELOG và danh sách file trong tarball. Không có
  test, cấu hình, tài liệu nội bộ, mã kiểm thử hay hướng dẫn agent trong gói.
- `npm publish ./artifacts/react-strudel-kit-0.2.0-rc.0.tgz --access public --tag next --dry-run --ignore-scripts`
  mô phỏng thành công. Registry chỉ có latest 0.1.1 khi kiểm tra. Chưa xác minh
  quyền publish. Không thay tag hoặc tải gói lên registry.

## Thư viện và website

| Lệnh | Kết quả |
| --- | --- |
| `npm audit --audit-level=high` và `npm audit --omit=dev` | 0 cảnh báo ở cả hai lần kiểm tra |
| `npm run lint` | Đạt |
| `npm test -- --run` | 228/228 test, 24 file |
| `npm run build` | Đạt, bao gồm typecheck và 28 route prerender. Còn cảnh báo chunk lớn |
| `npm run test:e2e` | Chạy độc lập đạt 62/62 trên Chromium, gồm layout 375/768/1440/1920 px và axe tại 375/1440 px |

Lần E2E đầu bị gián đoạn và có lỗi tải trang khi một build khác cùng ghi
`dist`. Tránh chạy đồng thời nhiều build vào cùng thư mục. Kiểm thử Chromium
đã thả một pattern cũ đang đợi sau Stop và Play mới, xác nhận các nốt mới
tiếp tục phát. Tác dụng phụ của JavaScript tùy ý trên global Strudel nằm
ngoài khả năng hủy của hook. Không chạy code chưa tin cậy.

## Kiểm tra audio tự động

Chạy `npm run test:package` từ ứng viên sạch trước khi đo. Giữ nguyên
`artifacts/package-validation.json`, tarball và bản build consumer React 19
đi kèm. Script đối chiếu integrity trước khi mở consumer ở loopback.
Chạy một trong các lệnh sau từ repository với Playwright đã cài browser tương ứng.

```sh
node scripts/audio-qa.mjs smoke
node scripts/audio-qa.mjs hour
node scripts/audio-qa.mjs matrix
node scripts/audio-qa.mjs matrix webkit
```

Lệnh cuối chỉ chọn một engine. Linux dùng WebKit WPE với các thư viện hệ
thống và launcher qua biến `PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH`. Các bản thử
đều dùng cùng JavaScript consumer đã đóng gói. Không patch Strudel hoặc Web Audio
để thay đổi số kênh. Báo cáo nằm trong `artifacts/audio-*.json`.

| Môi trường | Kết quả |
| --- | --- |
| Windows · Chromium 156.0.8078.4 | Đạt Play đầu, mute và phục hồi âm ngân, Update, Stop, pattern im lặng, đổi âm, suspend và Play lại |
| Windows · Firefox 157.0 | Đạt cùng luồng. Không đo phổ thấp hay heap qua CDP |
| Windows · WebKit 27.2 | Không có AudioContext trong browser build này. Chưa thể kiểm tra playback |
| Ubuntu 26.04 WSL · WebKit 27.2 | Lỗi Play đầu với `Channel count cannot be 0`. Không kết luận các bước sau |

Trên WebKit WPE, `destination.channelCount` là 2, còn `maxChannelCount` là 0.
Khi tạo đầu ra, Strudel 1.3.0 gán giá trị tối đa cho `channelCount`. Cần kiểm
tra riêng trên Safari thật trước khi quyết định phạm vi hỗ trợ và hướng xử lý.

Phép thử dài tách khỏi smoke test. Mỗi vòng kiểm tra âm đang ngân, mute,
khôi phục âm lượng, Update, Stop, phát im lặng rồi phát âm cao. Probe đếm
context realtime đã nối đến destination, các đầu ra đang nối, nguồn đã start
chưa có sự kiện ended và JS heap qua CDP. Các nguồn có thể chạy hết trong
im lặng sau Stop. JS heap không bao gồm toàn bộ bộ nhớ audio native.

## Kiểm tra trên thiết bị thật

Safari trên iPad, Safari trên iPhone và Chrome Android chưa có kết quả. Khi
kiểm tra, dùng đúng bản build consumer nêu trên, ghi phiên bản OS, browser,
đầu ra đang dùng và xác nhận trực tiếp của người nghe. Bắt đầu từ mức âm
lượng thấp do người nghe lựa chọn.

1. Nhấn Play, Update rồi Stop. Kiểm tra thay đổi nốt, độ trễ và tiếng còn lại.
2. Nhấn Long tone, Master mute, Master half rồi Master full. Nghe âm ngân,
   tiếng vang và tiếng click/pop. Stop rồi Silent pattern phải im lặng.
3. Khóa và mở máy trong khi phát, ghi Audio state và Playback trước và sau.
   Nếu bị ngắt, xác nhận chỉ phát lại sau thao tác Play mới.
4. Thử thay hoặc rút thiết bị âm thanh. Ghi điều quan sát được và thao tác
   phục hồi. Không coi việc chuyển tab là bằng chứng ngắt audio.
