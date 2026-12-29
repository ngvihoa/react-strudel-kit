# React Strudel Kit 0.2.0-rc.2 · 29/12/2026

**RSK-006a đạt trên cả ba engine.** Đã sửa lỗi Play đầu trên WebKit Linux.
Chủ dự án đã xác nhận chung cho iPad. Đã đóng RSK-006b. Chưa phát hành.

## Ứng viên

- Commit sạch `687de6fdc200c3d271c028c70e5671a3af0f105e` trên `work/rsk-020`.
- Gói Windows `artifacts/react-strudel-kit-0.2.0-rc.2.tgz`, 54 file, 78.470 byte.
- Integrity `sha512-jynxMCapYaqtMkE5Y5Po5RJJvRQXZNU8sAs4TNy7yC8uB/CbGuSISIw7W06A8OO11yZz4+oPy/97Xt9kLRfMYg==`.
- React 18.3.1 và 19.3.0, Node 24.15.0, TypeScript 6.0.3, Vite 8.4.6.
  Giữ nguyên `@strudel/web@1.3.0` và `@strudel/mini@1.2.6`.

## Sửa lỗi WebKit

WebKit 27.2 trong WSL có 2 kênh đang hoạt động, nhưng báo
`maxChannelCount = 0`. Thử trực tiếp cho thấy việc gán 0, 1 và cả 2
đều bị từ chối. Superdough 1.3.0 luôn gán mức tối đa khi tạo controller.

[Adapter](../../../packages/react-strudel-kit/src/audio-output.ts#L38)
giữ nguyên cấu hình hiện tại khi số kênh tối đa là 0 và số kênh đang dùng
là số dương. Chỉ trong lúc tạo controller đồng bộ, adapter tạm che thuộc
tính `channelCount` trên đúng destination đó để bỏ qua lần gán 0. Khôi
phục thuộc tính trong `finally`, kể cả khi tạo controller thất bại. Không
thay prototype, sửa dependency, đổi giá trị max hoặc giả lập số kênh trong
script QA. Các đầu ra có số kênh tối đa dương vẫn đi theo đường cũ.

Ba test mới thất bại trước sửa và đạt sau sửa, gồm đầu ra cố định 1 và 2
kênh cùng trường hợp khởi tạo bị lỗi. Test thứ tư xác nhận đầu ra cho phép
đổi số kênh vẫn dùng cách chọn kênh gốc. Khi nâng Strudel, cần kiểm tra
lại đoạn tương thích này và bỏ khi upstream đã xử lý đầu ra cố định.

## Kết quả trên cùng tarball Windows

Chạy `node scripts/audio-qa.mjs matrix` trên Windows. Trong Ubuntu 26.04
WSL chạy `node scripts/audio-qa.mjs matrix webkit` với launcher WPE rồi GTK
qua `PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH`. Cả hai dùng bản build consumer
React 19.3.0 đi kèm gói Windows. Dữ liệu cục bộ trong
`artifacts/audio-matrix-0.2.0-rc.2-{win32,linux-wpe,linux-gtk}.json`.

| Môi trường | Kênh hiện tại / tối đa | Kết quả |
| --- | --- | --- |
| Windows · Chromium 156.0.8078.4 | 2 / 2 | Đạt |
| Windows · Firefox 157.0 | 2 / 2 | Đạt |
| WSL · WebKit WPE 27.2 | 2 / 0 | Đạt |
| WSL · WebKit GTK 27.2 | 2 / 0 | Đạt |
| Windows · WebKit 27.2 | Không đo được | Build thiếu AudioContext |

Bốn lượt chạy có Web Audio đều đạt kiểm tra tín hiệu khi Play, đổi âm lượng
trên âm ngân, Update sang G4, Stop, pattern im lặng, đổi nốt, suspend và
resume không tự phát, Play lại, clock, sample WAV, retry và context đóng.
Mỗi lượt có một context đã nối, 0 output sau Stop và 0 lỗi. Lệnh tổng hợp
trên Windows báo chưa đủ engine do WebKit Windows không cung cấp Web Audio.
Kết quả WebKit Linux không chứng nhận Safari trên thiết bị thật.

`node scripts/audio-qa.mjs smoke` đạt 6 vòng trên Chromium trong 15,4 giây.
Theo yêu cầu của chủ dự án, **không lặp bài 60 phút**. Kết quả 367 vòng
và 36 lần gián đoạn thuộc [RC.1](qa-rc.1.md#phiên-60-phút). Không gán
kết quả này cho RC.2.

## Kiểm tra dự án và phân phối

- Windows, npm 10.8.2. `npm run lint`, `npm test -- --run --maxWorkers=2`
  đạt 235/235 trong 24 file. `npm run build` gồm typecheck và prerender
  28 trang, 404, sitemap và robots. Vẫn có cảnh báo chunk lớn.
  `npm audit --audit-level=high` và `npm audit --omit=dev` đều báo 0.
- `npm run test:e2e` trên Windows với Chromium đạt 62/62 trong 3,1 phút,
  gồm đổi trang khi đang phát, Stop khi đang chờ audio và kết quả
  Strudel trả về muộn sau khi phát pattern mới.
- `npm run test:package` đạt trên Windows và Linux (npm 9.2.0) cho cả hai
  phiên bản React, gồm bundler, NodeNext, README, build và playback.
  Tarball đóng lại trên Linux có 76.822 byte, 20/54 file khác dấu xuống
  dòng và toàn bộ nội dung khớp khi chuẩn hóa. Trên Linux, kiểm tra thêm
  `npm run test:package -- --artifact` với **đúng gói Windows** cũng đạt.
- `npm view react-strudel-kit versions dist-tags --json` cho thấy RC.2
  chưa dùng, latest 0.1.1. Đã đối chiếu manifest, lockfile, danh sách
  file, README và CHANGELOG trong tarball. Không có tài liệu nội bộ hoặc
  mã kiểm thử đi kèm.
- `npm publish ./artifacts/react-strudel-kit-0.2.0-rc.2.tgz --tag next --access public --dry-run --ignore-scripts`
  mô phỏng thành công với cảnh báo chưa đăng nhập. Chưa xác nhận quyền
  publish hoặc kết quả GitHub Actions. Không push, publish hay đổi tag.

## Thiết bị thật

Theo [phạm vi RSK-006b v1.1](issues/RSK-006b.md#phạm-vi-v11), một iPad
là đủ. Mac, iPhone và Android chưa được kiểm chứng và không chặn nghiệm thu.
Lúc 23:44 ICT ngày 29/12/2026, chủ dự án trả lời “xác nhận” khi được
đề nghị chốt kết quả iPad cho RC.2. Đã đóng ticket theo xác nhận chung này.
Máy chủ tạm phục vụ demo React 19.3.0 từ đúng gói trên nhưng không ghi nhận
lượt tải từ thiết bị khác. Không thể xác minh độc lập phiên thử RC.2 qua
nhật ký. Đã đóng máy chủ và kiểm tra cổng, không thay đổi firewall.

Các xác nhận cụ thể về Play có tiếng và Stop tắt được thuộc
[RC.0](qa-rc.0.md) và [RC.1](qa-rc.1.md). Chưa có phiên bản iPadOS,
trình duyệt hay kết quả riêng trên RC.2 cho Play, Stop, Update, âm ngân,
reverb, ramp, click/pop, khóa màn hình, đổi đầu ra và phát lại.

## Tự review và kết luận

Đối chiếu `4ad175d..687de6f` với [đặc tả v1](spec-v1.md), tập trung vào
thay đổi sau `cc7147b`. Không phát hiện vi phạm quy ước repo hay lỗi mới
trong phần sửa WebKit. Đã kiểm tra việc khôi phục thuộc tính cả khi tạo
controller thất bại và đường khởi tạo thông thường khi số kênh tối đa dương.
Giới hạn đã nêu ở [RSK-002](issues/RSK-002.md) vẫn áp dụng cho tác dụng
phụ của JavaScript tùy ý trên trạng thái toàn cục của Strudel.

**Đã đóng 14/14 ticket. Chưa phát hành RC.2.** Xác nhận của chủ dự án
khép lại RSK-006b. Kiểm tra chi tiết trên thiết bị vẫn thiếu bằng chứng
và kết quả 60 phút thuộc RC.1. Quy trình tự động chưa đủ điều kiện phát hành.
`npm whoami` trả về `ENEEDAUTH` trên máy này. Chưa có lệnh phát hành riêng.
