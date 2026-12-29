# React Strudel Kit 0.2.0-rc.2 · 30/12/2026

> Sau RC.2, chủ dự án đã duyệt riêng [0.2.0 chính thức](qa-0.2.0.md) với tag `latest` và kết quả iPad, phiên 60 phút đã có. Các kết luận dưới đây thuộc thời điểm phát hành RC.2.

**Đã phát hành RC.2 với tag `next`.** RSK-006a đạt
trên cả ba engine. RSK-006b đóng theo xác nhận chung cho iPad trước khi
đóng gói lại. Xem [giới hạn bằng chứng thiết bị](#thiết-bị-thật).

## Phát hành npm

[Bản thử 0.2.0-rc.2](https://www.npmjs.com/package/react-strudel-kit/v/0.2.0-rc.2)
được registry ghi nhận ngày 30/12/2026 lúc 00:34:54 ICT. Chủ dự án yêu
cầu phát hành và đồng ý ngoại lệ QA chỉ cho RC.2 với tag `next`. Không
áp dụng cho stable hay các bản sau. Đã khôi phục cấu hình ban đầu và đăng
xuất phiên npm tạm. Không push GitHub, tạo tag Git hay triển khai website.

- Lần xác thực đầu hết hạn. Đã kiểm tra registry chưa có RC.2 trước khi
  thử lại. npm 11.6.2 xác thực qua trình duyệt và đăng đúng tarball bằng
  `npm publish ./artifacts/react-strudel-kit-0.2.0-rc.2.tgz --access public --tag next --ignore-scripts --registry=https://registry.npmjs.org/`.
- `npm dist-tag ls react-strudel-kit` xác nhận `next: 0.2.0-rc.2` và
  `latest: 0.1.1`. [Metadata công khai](https://registry.npmjs.org/react-strudel-kit/0.2.0-rc.2)
  và file tải từ đường dẫn mặc định khớp SHA-512 dưới đây.
- Lượt cài đầu gặp 404 được lưu trong bộ nhớ đệm trước khi gói xuất hiện.
  Khi đường dẫn trả HTTP 200, `npm run test:package -- --registry` trên
  Windows tại `d7248c9` đạt cả React 18.3.1 và 19.3.0. Đã kiểm tra cài đặt
  công khai, khai báo kiểu bundler và NodeNext, ví dụ README, build, phát,
  cập nhật, dừng và unmount. Lưu metadata trong
  `artifacts/package-registry-0.2.0-rc.2.json`. Gói đóng lại giống từng
  byte với bản đã phát hành từ `d945041`.

## Ứng viên

- Commit sạch `d94504187c7a711464a9dead4ddddaee8b69d4a6` trên `work/rsk-020`.
- Gói Windows `artifacts/react-strudel-kit-0.2.0-rc.2.tgz`, 54 file, 79.954 byte.
- Integrity `sha512-8+rtMBF4b5EyP9fVd5pGEEAyTgmmF/PAabi6ZJd+JEQdqdYQh/RQYJzEMo/s8572eGu3AG0h8fO+fK8Yu0VJHw==`.
- React 18.3.1 và 19.3.0, Node 24.15.0, TypeScript 6.0.3, Vite 8.4.6.
  Giữ nguyên `@strudel/web@1.3.0` và `@strudel/mini@1.2.6`.

Trước khi phát hành, RC.2 chưa có trên registry nên giữ số phiên bản. Gói ngày 29/12 từ
`687de6f` và báo cáo gốc được lưu riêng tại `artifacts/rc.2-687de6f/`.
So sánh sau giải nén cho thấy chỉ README và CHANGELOG thay đổi. 52 file
còn lại giống từng byte. Chỉ dùng gói có SHA-512 nêu trên nếu phát hành.
File [chime.wav](../../../public/chime.wav) thuộc website và không nằm
trong gói npm.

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

Chạy `node scripts/audio-qa.mjs matrix chromium` và
`node scripts/audio-qa.mjs matrix firefox` trên Windows. Trong Ubuntu 26.04
WSL chạy `node scripts/audio-qa.mjs matrix webkit` với launcher WPE rồi GTK
qua `PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH`. Cả hai dùng bản build consumer
React 19.3.0 đi kèm gói Windows. Dữ liệu cục bộ trong
`artifacts/audio-matrix-0.2.0-rc.2-{win32-chromium,win32-firefox,linux-wpe,linux-gtk}.json`.
Lượt WPE đầu không mở được thiết bị âm thanh khi chưa đặt `GST_PLUGIN_PATH`.
Sau khi nạp plugin GStreamer, WPE đạt. GTK cần `gtk4-broadwayd` thay cho
daemon GTK 3. Cả hai lượt thành công đều kiểm tra tín hiệu Web Audio.

| Môi trường | Kênh hiện tại / tối đa | Kết quả |
| --- | --- | --- |
| Windows · Chromium 156.0.8078.4 | 2 / 2 | Đạt |
| Windows · Firefox 157.0 | 2 / 2 | Đạt |
| WSL · WebKit WPE 27.2 | 2 / 0 | Đạt |
| WSL · WebKit GTK 27.2 | 2 / 0 | Đạt |
| Windows · WebKit 27.2 | Không đo được | Build thiếu AudioContext ở lần kiểm tra trước, không chạy lại |

Bốn lượt chạy có Web Audio đều đạt kiểm tra tín hiệu khi Play, đổi âm lượng
trên âm ngân, Update sang G4, Stop, pattern im lặng, đổi nốt, suspend và
resume không tự phát, Play lại, clock, sample WAV, retry và context đóng.
Mỗi lượt có một context đã nối, 0 output sau Stop và 0 lỗi.
Kết quả WebKit Linux không chứng nhận Safari trên thiết bị thật.

`node scripts/audio-qa.mjs smoke` đạt 6 vòng trên Chromium trong 15,2 giây.
Theo yêu cầu của chủ dự án, **không lặp bài 60 phút**. Kết quả 367 vòng
và 36 lần gián đoạn thuộc [RC.1](qa-rc.1.md#phiên-60-phút). Không gán
kết quả này cho RC.2.

## Kiểm tra trước khi phát hành

- Windows, npm 10.8.2. `npm run lint` đạt. `npm test -- --run --maxWorkers=2`
  đạt 236/236 trong 24 file trên cả `a1a6041` và `d945041`.
  `npm run build` gồm typecheck và prerender
  28 trang, 404, sitemap và robots. Vẫn có cảnh báo chunk lớn.
  `npm audit --audit-level=high` và `npm audit --omit=dev` đều báo 0.
- `npm run test:e2e` đạt 58/63 trên `a1a6041`. Một bài hết thời gian
  khi máy thiếu bộ nhớ. Bốn bài kiểm tra liên kết xem WAV như một trang.
  Sau khi tách kiểm tra liên kết tải file, trên `d945041` chạy
  `npm run test:e2e -- -g "all routes fit|every nested route|API prepares|API shows"`
  đạt 7/7, gồm cả 5 bài trên và 2 bài API. Chạy riêng toàn bộ
  `npm run test:e2e` trên `d945041` với `CI=true` đạt **63/63** trong
  3,1 phút. Đã kiểm tra 375, 768, 1440 và 1920 px, axe ở 375 và 1440 px,
  tải lỗi rồi thử lại, phát WAV bằng bàn phím, gián đoạn và context đóng.
- Lượt `npm run test:package` đầu trên Windows dừng khi máy thiếu bộ nhớ.
  Chạy riêng trên `d945041` đạt cho cả hai phiên bản React, gồm bundler,
  NodeNext, bốn ví dụ README, build và playback. Trên Ubuntu WSL, `npm ci`
  và `npm run test:package` đạt tại `a1a6041`. Sau khi cập nhật test,
  `npm run test:package -- --artifact` đạt trên `d945041` với **đúng gói Windows**.
- `npm view react-strudel-kit versions dist-tags --json` cho thấy RC.2
  chưa dùng, latest 0.1.1. Đã đối chiếu manifest, lockfile, danh sách
  file, README và CHANGELOG trong tarball. Không có tài liệu nội bộ hoặc
  mã kiểm thử đi kèm.
- `npm publish ./artifacts/react-strudel-kit-0.2.0-rc.2.tgz --tag next --access public --dry-run --ignore-scripts --json`
  trả về đúng SHA-512 và 54 file. Đã kiểm tra lại sau khi đăng nhập trước
  khi thực hiện lệnh phát hành.

## Thiết bị thật

Theo [phạm vi RSK-006b v1.1](issues/RSK-006b.md#phạm-vi-v11), một iPad
là đủ. Mac, iPhone và Android chưa được kiểm chứng và không chặn nghiệm thu.
Lúc 23:44 ICT ngày 29/12/2026, chủ dự án trả lời “xác nhận” khi được
đề nghị chốt kết quả iPad cho RC.2. Đã đóng ticket theo xác nhận chung này.
Máy chủ tạm phục vụ demo React 19.3.0 từ gói `687de6f` nhưng không ghi nhận
lượt tải từ thiết bị khác. Không thể xác minh độc lập phiên thử RC.2 qua
nhật ký. Đã đóng máy chủ và kiểm tra cổng, không thay đổi firewall.

Các xác nhận cụ thể về Play có tiếng và Stop tắt được thuộc
[RC.0](qa-rc.0.md) và [RC.1](qa-rc.1.md). Chưa có phiên bản iPadOS,
trình duyệt hay kết quả riêng trên RC.2 cho Play, Stop, Update, âm ngân,
reverb, ramp, click/pop, khóa màn hình, đổi đầu ra và phát lại.

## Tự review và kết luận

Đối chiếu `687de6f..d945041` với [đặc tả v1](spec-v1.md). README và
website phân biệt bản mặc định với tag thử nghiệm chưa phát hành. Test đối
chiếu ví dụ React trong README với [mã đang chạy](../../../src/content/OutputExample.tsx).
Đã kiểm tra liên kết nội bộ, bản prerender và file WAV trong bản build.
Không phát hiện vi phạm quy tắc đóng gói. Chưa chạy GitHub Actions hay
triển khai website. Bài 60 phút và kiểm tra thiết bị vẫn lần lượt là
`skipped` và `pending` trong T3. Không gán kết quả cũ cho gói mới.

Lần trước đã đối chiếu `4ad175d..687de6f` với đặc tả, tập trung vào
thay đổi sau `cc7147b`. Không phát hiện vi phạm quy ước repo hay lỗi mới
trong phần sửa WebKit. Đã kiểm tra việc khôi phục thuộc tính cả khi tạo
controller thất bại và đường khởi tạo thông thường khi số kênh tối đa dương.
Giới hạn đã nêu ở [RSK-002](issues/RSK-002.md) vẫn áp dụng cho tác dụng
phụ của JavaScript tùy ý trên trạng thái toàn cục của Strudel.

**Đã đóng 14/14 ticket và phát hành bản thử.** Xác nhận của chủ dự án
khép lại RSK-006b. Kiểm tra chi tiết trên thiết bị vẫn thiếu bằng chứng
và kết quả 60 phút thuộc RC.1. Chưa phê duyệt phát hành bản stable.
