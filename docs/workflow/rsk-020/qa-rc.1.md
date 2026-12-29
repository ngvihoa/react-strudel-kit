# React Strudel Kit 0.2.0-rc.1 · Kiểm chứng cục bộ

Ngày 2026-12-29. **Chưa đủ điều kiện phát hành.** Bản này thay thế
[RC.0](qa-rc.0.md). Chưa có kết quả thiết bị thật cho gói mới.

## Nguồn và gói

- Cây sạch `cc7147b13e0863670d5f37cdb4691a45dc8c3852`, nhánh `work/rsk-020`.
- `artifacts/react-strudel-kit-0.2.0-rc.1.tgz`, 54 file, 77.926 byte.
- Integrity `sha512-FSXulLT2EkR8j9z7y1wUxmGpIqAJiu+FsQRl5xgnPUvAocjKTtgSmJ4Cj1CHQl39WzuzYrmP6J0bii9QbJZ/Ow==`.
- Node 24.15.0, npm 10.8.2 trên Windows, TypeScript 6.0.3, Vite 8.4.6.
  Giữ `@strudel/web@1.3.0` và `@strudel/mini@1.2.6`.
- `npm view react-strudel-kit versions dist-tags --json` cho thấy 0.2.0-rc.1
  chưa dùng, latest 0.1.1. Đã kiểm tra lockfile, 54 đường dẫn, README và
  CHANGELOG trong gói, bao gồm hướng dẫn nâng cấp. Không có test, fixture,
  tài liệu nội bộ, cấu hình hay script phát triển.
- `npm publish ./artifacts/react-strudel-kit-0.2.0-rc.1.tgz --tag next --access public --dry-run --ignore-scripts`
  mô phỏng thành công và cảnh báo chưa đăng nhập. Không kiểm chứng quyền
  phát hành. Chưa push, publish hoặc thay tag.

## Kiểm tra hồi quy

Trên Windows, `npm audit --audit-level=high` và `npm audit --omit=dev` đều
báo 0. `npm run lint`, `npm run typecheck` và `npm test -- --run` đạt 231/231
trong 24 file. `npm run build` tạo 28 trang, 404, sitemap và robots. Vẫn có
cảnh báo chunk lớn. `npm run test:package` đạt với React 18.3.1 và 19.3.0
trên Chromium 156.0.8078.4, gồm cài ngoài workspace, integrity, bundler,
NodeNext, ba ví dụ README, build và playback.

`npm run test:e2e` đạt 62/62 trên Chromium, gồm bố cục 375, 768, 1440,
1920 px, axe, bàn phím, chuyển trang, đổi pattern, giữ nháp và phục hồi.
Lần đầu chạy nhiều tác vụ nặng cùng lúc, máy báo thiếu bộ nhớ ảo. Đã
chạy lại Linux từ checkout sạch và tách các lần build.

Trên Ubuntu 26.04 WSL, Node 24.15.0 và npm 9.2.0, `npm ci` rồi
`npm run test:package` đạt trên cả React 18.3.1 và 19.3.0. Gói Linux đóng
lại có 76.272 byte. So sánh giải nén cho kết quả chỉ khác dấu xuống dòng
ở 20/54 file. `npm run test:package -- --artifact` cài đúng tệp Windows
77.926 byte trên Linux, đối chiếu SHA-512 và đạt với cả hai phiên bản React.

### Thay đổi sau review

- RSK-003b gộp luồng đọc và blob giữ lại vào **cùng mức 64 MiB encoded**.
  Sau khi giữ 48 MiB, hai stream khai báo 16 MiB cùng đến. Chỉ stream đầu
  được đọc. Stream tiếp theo bị hủy trước chunk đầu. Nếu thiếu header,
  dừng ở chunk vượt giới hạn. Trả lại phần đã giữ khi lỗi và phần khai
  thừa khi đọc xong. Trần PCM là 128 MiB, chưa tính bộ nhớ tạm của decoder.
- RSK-005 giữ lệnh resume trong từng thao tác Play, dùng chung promise
  khởi tạo theo AudioContext và cho thử lại nếu promise bị từ chối.
  Trên cùng Chromium, 41 lượt Play/Stop cho 4 lượt nạp worklet ở RC.1,
  so với 84 ở RC.0. Bộ đếm WorkletPendingTasks sau GC tương ứng là 4 và 84.
  Kiểm thử tarball kiểm tra số lần nạp không tăng khi Play lại.
- Ba kiểm thử hồi quy về khởi tạo lặp, giới hạn header và stream thiếu
  header đều thất bại trên mã cũ và đạt sau sửa. Các test bổ sung kiểm tra
  hủy một caller khi caller khác còn chờ, retry và trả lại ngân sách.

## Kiểm tra audio trên gói Windows

Dùng consumer React 19.3.0 đi cùng tarball. Chạy `node scripts/audio-qa.mjs matrix`
trên Windows và `node scripts/audio-qa.mjs matrix webkit` trên WSL với từng
launcher qua `PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH`. Báo cáo trong
`artifacts/audio-matrix-0.2.0-rc.1-*.json`.

| Môi trường | Kết quả |
| --- | --- |
| Windows, Chromium 156.0.8078.4 | Đạt vòng playback và kiểm tra output |
| Windows, Firefox 157.0 | Đạt cùng luồng, gồm phổ thấp qua Web Audio. Không đo JS heap bằng CDP |
| Windows, WebKit 27.2 | Build không cung cấp AudioContext. Chưa kiểm tra playback |
| Ubuntu 26.04 WSL, WebKit 27.2 WPE và GTK | Cả hai lỗi ngay lúc Play với `Channel count cannot be 0` |

Chromium và Firefox kiểm tra mute trước Play, âm đang ngân, đổi âm lượng,
G4 sau Update, Stop, pattern im lặng, phổ thấp sau đổi nốt, WAV và retry,
clock, suspend, resume và context đóng. Khi đã suspend, thay volume không
gọi resume. Khi browser resume, output vẫn im đến Play mới. Không suy ra
kết quả khóa màn hình hoặc đổi tai nghe từ việc gọi suspend trong script.

WebKit Linux trả `channelCount = 2` và `maxChannelCount = 0`. Superdough
trong `@strudel/web@1.3.0` gán giá trị tối đa này cho số kênh hiện tại
khi khởi tạo đầu ra. Chưa xác nhận các bước sau Play hoặc hành vi trên
Safari. Không thay đổi số kênh trong bộ đo. Ma trận tổng thể chưa đạt.

### Phiên 60 phút

**Đã tạm dừng theo yêu cầu.** Mẫu cuối ở 29 phút 21 giây, 179 vòng và
17 lần gián đoạn. Chưa đủ thời lượng nghiệm thu. Xem [checkpoint](checkpoint.md).

Chạy `node scripts/audio-qa.mjs hour` từ 16:17:35 ICT trên Windows,
Chromium 156.0.8078.4. Đọc các cửa sổ 10 phút bằng
`node scripts/audio-hour-report.mjs`. Mỗi vòng phát âm ngân, ramp về 0
rồi khôi phục, Update sang G4, Stop, phát im lặng, đổi sang âm cao rồi
Stop. Cứ 10 vòng mô phỏng một lần gián đoạn và phục hồi.

Bộ đo đếm context realtime từng nối tới destination, đường phát còn nối,
nguồn đã bắt đầu nhưng chưa nhận ended, JS heap qua CDP. Kiểm tra riêng
kết nối hẹn giờ có gain bằng 0 của Strudel và yêu cầu biến mất trong lần
kiểm tra tiếp theo với timeout 300 ms. Không suy ra mức bộ nhớ native,
context chưa từng nối đầu ra hoặc chất lượng nghe thực tế từ các số này.

## Bằng chứng còn thiếu

Chưa có kết quả nghe trên RC.1. iPad đã xác nhận nghe được và Stop tắt
tiếng ở RC.0. Không chuyển kết quả đó sang bản mới. Cần đối chiếu riêng
Safari trên macOS, iPhone, iPad và Chrome trên Android theo [các bước nghe](qa-rc.0.md#kiểm-tra-trên-thiết-bị-thật).
Chưa có GitHub Actions cho revision này. Không mở rộng cam kết hỗ trợ.
