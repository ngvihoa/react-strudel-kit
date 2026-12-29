# React Strudel Kit 0.2.0-rc.1 · Kiểm chứng cục bộ

Ngày 2026-12-29. **Chưa đủ điều kiện phát hành.** Bản này thay thế
[RC.0](qa-rc.0.md). iPad đã chạy được, còn thiếu kiểm chứng trên các
thiết bị khác và WebKit Linux chưa qua Play đầu.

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

**Đạt RSK-005.** Ngày 29/12/2026, 21:58:50–22:58:59 ICT. Thời gian
đo trong vòng lặp là 3.606.953 ms. Hoàn thành 367 vòng và 36 lần
suspend/resume, không có lỗi. Báo cáo `artifacts/audio-hour-0.2.0-rc.1.json`
khớp SHA và integrity nêu trên. Script tổng hợp trả mã 0.

Mọi mẫu đều có một context realtime đã nối đầu ra. Sau cả hai lần Stop
trong mỗi vòng, không còn đường phát âm nào nối tới destination. Không
phát hiện âm cũ khi mở pattern im lặng hoặc đổi sang nốt cao. Có tổng
cộng 51 kết nối hẹn giờ im lặng tại thời điểm lấy mẫu, tất cả đều vượt
qua kiểm tra ngắt trong 300 ms. Một số nguồn vẫn chạy đến hết trong im
lặng, tối đa 4 sau Stop và 5 tại thời điểm lấy mẫu đang phát.

| Phút | Vòng | JS heap thấp nhất (byte) | JS heap cao nhất (byte) | Nguồn sau Stop |
| --- | ---: | ---: | ---: | ---: |
| 0–10 | 60 | 6.622.544 | 14.818.396 | 2–4 |
| 10–20 | 61 | 7.068.408 | 9.300.056 | 3–4 |
| 20–30 | 61 | 7.648.184 | 9.472.052 | 3–4 |
| 30–40 | 61 | 7.659.576 | 9.504.504 | 3–4 |
| 40–50 | 62 | 7.589.908 | 9.734.152 | 3–4 |
| 50–hết | 62 | 7.706.924 | 9.740.080 | 3–4 |

Mức heap thấp nhất tăng trong 20 phút đầu, sau đó dao động trong khoảng
7,59–7,71 MB. Đỉnh từng khoảng sau 10 phút đầu vẫn tăng nhẹ. Đối chiếu
phép đo riêng `node scripts/audio-memory.mjs --profile` trên cùng RC.1
đã lưu lúc tạm dừng, sau thu gom rác có 4 WorkletPendingTasks và 16 Promise
ở cả ba mốc 50, 250 và 500 vòng. Không ghi nhận lại đà tăng số tác vụ
worklet của RC.0. Phép đo riêng chưa tới 750 vòng. Không kết luận về
rò rỉ bộ nhớ native từ các số liệu này.

#### Cách đo

Lần đo lúc 16:17:35 ICT tạm dừng ở 29 phút 21 giây, 179 vòng và
17 lần gián đoạn. Đã lưu riêng [checkpoint](checkpoint.md).

Chạy lại `node scripts/audio-qa.mjs hour` từ 21:58:50 ICT trên Windows,
Chromium 156.0.8078.4. Đọc các cửa sổ 10 phút bằng
`node scripts/audio-hour-report.mjs`. Mỗi vòng phát âm ngân, ramp về 0
rồi khôi phục, Update sang G4, Stop, phát im lặng, đổi sang âm cao rồi
Stop. Cứ 10 vòng mô phỏng một lần gián đoạn và phục hồi.

Bộ đo đếm context realtime từng nối tới destination, đường phát còn nối,
nguồn đã bắt đầu nhưng chưa nhận ended, JS heap qua CDP. Kiểm tra riêng
kết nối hẹn giờ có gain bằng 0 của Strudel và yêu cầu biến mất trong lần
kiểm tra tiếp theo với timeout 300 ms. Không suy ra mức bộ nhớ native,
context chưa từng nối đầu ra hoặc chất lượng nghe thực tế từ các số này.

## Kiểm tra trên iPad

Ngày 29/12/2026 khoảng 22:06 ICT, người dùng thử lại trên cùng iPad qua
Wi-Fi. Sau lần truy cập đầu bị timeout, người dùng xác nhận đã thấy các nút
và chạy được. Máy chủ ghi nhận tải HTML, cả hai JS và WAV của consumer
React 19.3.0 nêu trên. Đã đóng máy chủ tạm, không thay firewall.

Người dùng báo kết quả nghe và khóa màn hình giống buổi chiều. Theo đối
chiếu với xác nhận trước đó, Play có tiếng và Stop tắt. Chưa đủ thông tin
để xác định âm có tự phát lại sau mở khóa hay cần Play mới. Chưa có kết
luận riêng về Update, âm ngân, reverb, ramp, click/pop, đổi tai nghe hoặc
phát WAV. Chưa ghi nhận phiên bản iPadOS và trình duyệt.

Chưa thử Safari trên macOS, iPhone và Chrome trên Android theo
[các bước nghe](qa-rc.0.md#kiểm-tra-trên-thiết-bị-thật). Chưa có GitHub
Actions cho revision này. Không mở rộng cam kết hỗ trợ.

## Review và kết luận RSK-009b

Tự rà soát thay đổi từ `4ad175d` đến `cc7147b`, đối chiếu
[đặc tả v1](spec-v1.md) và [kế hoạch v1](tickets-v1.md).

**Quy ước repository — đạt, 0 vi phạm.** Đã rà nội dung tarball, cách
lấy ví dụ từ mã nguồn, chuyển trang, giữ nháp và giới hạn khởi động
audio từ thao tác người dùng. Không có thay đổi runtime sau ứng viên.

**Nghiệm thu theo đặc tả — chưa đạt.** Còn 1 lỗi mức cao và 1 nhóm bằng
chứng bắt buộc chưa đủ, theo mục kiểm chứng audio ở dòng 60–63.

1. RSK-006a. WebKit Linux lỗi ngay lần Play đầu. Đường gọi từ
   [engine.ts](../../../packages/react-strudel-kit/src/engine.ts#L51)
   tới [audio-output.ts](../../../packages/react-strudel-kit/src/audio-output.ts#L43)
   khởi tạo controller của Superdough khi số kênh tối đa là 0. Cần xử lý
   tương thích hoặc xác định rõ phạm vi hỗ trợ trước khi phát hành.
2. RSK-006b. iPad mới xác nhận được playback cơ bản. Cần kết quả phục hồi
   sau khóa và đổi đầu ra trên thiết bị thật, cùng các nền tảng còn thiếu.

Giới hạn RSK-002 vẫn áp dụng. Bỏ lần chuẩn bị cũ cho phép pattern mới
phát. Không thể hủy tác dụng phụ của JavaScript tùy ý trong
[`repl.evaluate`](../../../packages/react-strudel-kit/src/engine.ts#L44)
trên global Strudel. Không suy rộng sang tình huống treo ở khởi tạo
hoặc khởi động scheduler.

**Chưa phát hành RC.1.** Báo cáo sẵn sàng đã hoàn tất với kết luận chưa
đủ điều kiện. Nếu thay runtime, đóng gói phiên bản mới và kiểm tra lại.
Chỉ phát hành khi có yêu cầu riêng, dùng đúng tarball đã xác minh với
tag `next`, kiểm tra lại registry và giữ nguyên `latest`.
