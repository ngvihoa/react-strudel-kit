# Kiểm chứng react-strudel-kit 0.2.0-rc.0

Ngày 2026-12-29 · Bản thử cục bộ, chưa phát hành. Nguồn ứng viên là commit
`ed5845471161f4b52f586320bfee58bf394be495` từ cây làm việc sạch.
Các script và test bổ sung ở `00dd57d` không thay đổi mã phân phối.

**Không phát hành RC.0.** Thay bằng [RC.1](qa-rc.1.md) sau khi phát hiện
việc đăng ký worklet lặp lại và siết giới hạn encoded cho dữ liệu đang đọc.
Các kết quả thiết bị thật bên dưới chỉ áp dụng cho RC.0.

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

**Đối chiếu Linux và Windows.** Trên Ubuntu 26.04 qua WSL, Node 24.15.0
và npm 9.2.0, `npm ci` rồi `npm run test:package` từ checkout sạch
`ed58454` đạt với cả hai phiên bản React. Gói Linux đóng lại có 75.778 byte.
So sánh nội dung giải nén cho thấy 20/54 file khác dấu xuống dòng LF/CRLF,
cả 54 file giống nhau sau khi chuẩn hóa. Không dùng integrity của gói Linux
thay cho ứng viên Windows.

Chạy thêm `npm run test:package -- --artifact` trên **cùng tệp 77.412 byte**
trên hai hệ điều hành, đều đạt với React 18.3.1 và 19.3.0. Trên PowerShell
dùng `npm.cmd run test:package '--' '--artifact'` để truyền đủ tham số.
Lệnh kiểm tra integrity trước khi cài, đối chiếu với lockfile của consumer,
giữ nguyên bản build dùng thử và thông tin nguồn. Kết quả Linux là chạy
cục bộ trong WSL. Thử riêng với integrity sai đã bị từ chối trước bước cài.
Chưa có kết quả GitHub Actions cho commit này.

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

Phạm vi RSK-002 là thao tác prepare bị treo. Lỗi treo trong bước khởi tạo
engine hoặc khởi động scheduler vẫn có thể chặn Play mới. Kiểm thử với
pattern thường không chứng minh khả năng cô lập tác dụng phụ như gọi
`setcpm` hoặc `.play()` sau một `await` trong JavaScript tùy ý.

## Ngân sách sample

Mỗi luồng đọc tối đa 16 MiB và có hai lượt chuẩn bị đồng thời trên mọi
batch. Catalog giữ tối đa 64 MiB encoded và 128 MiB PCM. Phần dữ liệu đang
đọc có thể thêm 32 MiB, tức tổng payload encoded có thể đến 96 MiB. Đây là
các mức tính trên dữ liệu, chưa tính bản sao tạm, chunk vượt ngưỡng và bộ
nhớ native của decoder. Việc từ chối khi đầy catalog xảy ra sau bước đọc.

Kiểm thử bổ sung dùng hai stream 16 MiB thực, header đúng 16.777.216 byte,
khi catalog đã giữ 48 MiB. Một stream được đăng ký, stream kia bị từ chối
trước decode. Hai caller cùng chờ một lượt fetch vẫn độc lập khi một bên
hủy chờ. [Usage](../../usage.md) và [audio integration](../../audio-integration.md)
phân biệt rõ hai ngân sách. README trong gói và trang API nêu mức catalog
nhưng chưa cộng phần đang đọc. Cần làm rõ tổng này ở lần cập nhật tiếp theo.

## Kiểm tra audio tự động

Chạy `npm run test:package` từ ứng viên sạch trước khi đo. Giữ nguyên
`artifacts/package-validation.json`, tarball và bản build consumer React 19
đi kèm. Script đối chiếu integrity trước khi mở consumer ở loopback.
Chạy một trong các lệnh sau từ repository với Playwright đã cài browser tương ứng.

```sh
node scripts/audio-qa.mjs smoke
node scripts/audio-qa.mjs hour
node scripts/audio-hour-report.mjs
node scripts/audio-memory.mjs
node scripts/audio-qa.mjs matrix
node scripts/audio-qa.mjs matrix webkit
```

Lệnh cuối chỉ chọn một engine và ghi file riêng. Linux dùng WebKit WPE và GTK với các thư viện hệ
thống và launcher qua biến `PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH`. Các bản thử
đều dùng cùng JavaScript consumer đã đóng gói. Không patch Strudel hoặc Web Audio
để thay đổi số kênh. Báo cáo nằm trong `artifacts/audio-*.json`.

| Môi trường | Kết quả |
| --- | --- |
| Windows · Chromium 156.0.8078.4 | Đạt Play đầu, mute và phục hồi âm ngân, Update, Stop, pattern im lặng, đổi âm, suspend và Play lại |
| Windows · Firefox 157.0 | Đạt cùng luồng, gồm phổ thấp qua AnalyserNode. Không đo heap qua CDP |
| Windows · WebKit 27.2 | Không có AudioContext trong browser build này. Chưa thể kiểm tra playback |
| Ubuntu 26.04 WSL · WebKit 27.2 WPE và GTK | Cả hai lỗi Play đầu với `Channel count cannot be 0`. Không kết luận các bước sau |

Trên cả hai bản WebKit Linux, `destination.channelCount` là 2, còn `maxChannelCount` là 0.
Khi tạo đầu ra, Strudel 1.3.0 gán giá trị tối đa cho `channelCount`. Cần kiểm
tra riêng trên Safari thật trước khi quyết định phạm vi hỗ trợ và hướng xử lý.

Chromium và Firefox đạt cả kiểm tra tín hiệu G4 sau Update, âm trầm biến
mất khi đổi sang nốt cao, đọc clock trước Play, mute trước Play, sample
WAV, retry, đóng context và báo lỗi khi Play lại. Suspend ngắt output,
đổi âm lượng không gọi resume, resume từ browser không tự phát. Fixture
không hiển thị `interruptionCount`. Số lần ngắt trong log đếm thao tác
thử. Giá trị hook được kiểm tra trong unit test.

Phép thử dài tách khỏi smoke test. Mỗi vòng kiểm tra âm đang ngân, mute,
khôi phục âm lượng, Update, Stop, phát im lặng rồi phát âm cao. Probe đếm
context realtime đã nối đến destination, các đầu ra đang nối, nguồn đã start
chưa có sự kiện ended và JS heap qua CDP. Các nguồn có thể chạy hết trong
im lặng sau Stop. JS heap không bao gồm toàn bộ bộ nhớ audio native.

## Phiên 60 phút

**Không hoàn tất trên RC.0.** Lần đo từ 15:35:37 đến 16:23:40 ICT dừng
khi tab Chromium crash sau 290 vòng và 29 lần mô phỏng gián đoạn. Máy có
cảnh báo thiếu bộ nhớ ảo trong cùng đợt QA. Không xác định nguyên nhân
crash từ dữ liệu này. Chuyển sang đo lại đầy đủ trên RC.1.

Một lần chạy bị gián đoạn sau 143 vòng. Lần kế tiếp dừng sau 31 vòng
hoàn chỉnh vì bộ đo còn thấy một kết nối sau Stop. Log cũ không cho biết
loại node. Không cộng thời gian hai lần này vào lần đo chính.

Trong Strudel 1.3.0, một số bộ hẹn giờ dùng ConstantSourceNode nối qua
GainNode có gain bằng 0. Bản đo mới kiểm tra ngay số output âm thanh và
tín hiệu sau Stop, ghi riêng các kết nối hẹn giờ có gain bằng 0, yêu cầu
mọi kết nối biến mất trong lần kiểm tra tiếp theo với timeout 300 ms.
Cứ 10 vòng, kiểm tra suspend, đổi âm lượng, resume và Play lại. Bản đo
không thay đổi graph đầu ra của ứng viên ngoài nhánh AnalyserNode dùng
để quan sát tín hiệu. Tệp `artifacts/audio-hour.json` ghi mỗi vòng.

### Đối chứng bộ nhớ

`node scripts/audio-memory.mjs` trên Chromium 156.0.8078.4 Windows chạy
200 vòng × 3 lượt Play/Stop cho mỗi chế độ. Dùng CDP yêu cầu thu gom rác
mỗi 25 vòng và sau khi để yên 12 giây. Phép đo độc lập này không ép thu
gom rác trong phiên 60 phút. Dữ liệu ở `artifacts/audio-memory.json`.

| Chế độ | Heap đầu (byte) | Vòng 150 | Vòng 200 | Sau 12 giây |
| --- | ---: | ---: | ---: | ---: |
| Không gắn bộ đo audio | 4.309.872 | 5.782.408 | 5.845.732 | 5.746.128 |
| Có bộ đo audio | 4.334.552 | 5.823.476 | 5.882.944 | 5.787.972 |

Hai chế độ đều có 61 DOM node ở mọi mẫu và trở về 7 AudioHandlers,
177 JSEventListeners sau khi nghỉ. Heap sau nghỉ cao hơn ban đầu khoảng
1,4 MiB ở cả hai chế độ. Tăng trưởng chậm lại trong 50 vòng cuối, chênh
lệch sau nghỉ giữa hai chế độ là 41.844 byte. Chưa đủ để kết luận không
có rò rỉ, đặc biệt với bộ nhớ ngoài JS heap.

Một phép đo sâu hơn với Long tone, 3 lượt Play mỗi vòng và 23 giây chờ
trước khi chụp heap cho thấy `blink::WorkletPendingTasks` tăng từ 302
lên 1.502 giữa vòng 50 và 250. Promise tăng từ 313 lên 1.513, trong khi
AudioHandlers giữ ở 17. Phiên đo riêng này dừng do tab bị crash khi máy
báo thiếu bộ nhớ ảo, sau hai mốc trên. Không có kết quả vòng 500 hoặc 750
cho RC.0. Phiên 60 phút chạy trong trình duyệt riêng.

Thử đối chứng trên Chromium 156.0.8078.4 bằng cách đếm các lần gọi
`Worklet.addModule` và đối tượng còn giữ sau GC. Sau Play đầu và Stop bằng
chuột, Strudel đã thực hiện 4 lượt nạp. Sau 40 lần Play/Stop bằng DOM,
con số này lên 84, đúng bằng số WorkletPendingTasks. Khi chỉ nạp lặp
một module rỗng trên AudioContext mới, không chạy Strudel, 81 lần nạp
cũng để lại 81 tác vụ. Sau khi đóng và bỏ tham chiếu context, số này về 0.
RC.1 tránh đăng ký lại trong mỗi lần Play của hook.

## Kiểm tra trên thiết bị thật

Ngày 2026-12-29, người dùng mở bản consumer trên iPad qua Wi-Fi và xác nhận
“Có tiếng, Stop tắt được”. Play và Stop đạt trên thiết bị đó. Người dùng báo
“đã test” thêm nhưng chưa nêu kết quả riêng cho Update, âm ngân, reverb,
thay đổi âm lượng, click/pop, khóa màn hình và đổi thiết bị. Chưa rõ phiên
bản iPadOS, trình duyệt và đầu ra âm thanh. Lượt tải WAV không đủ để xác
nhận sample phát được. Đã đóng máy chủ tạm. Chưa có bằng chứng cho Safari
trên macOS, iPhone hoặc Chrome trên Android.

Các bước nghe cần đối chiếu trên đúng bản build consumer nêu trên, với
âm lượng ban đầu ở mức thấp do người nghe lựa chọn.

1. Nhấn Play, Update rồi Stop. Kiểm tra thay đổi nốt, độ trễ và tiếng còn lại.
2. Nhấn Long tone, Master mute, Master half rồi Master full. Nghe âm ngân,
   tiếng vang và tiếng click/pop. Stop rồi Silent pattern phải im lặng.
3. Khóa và mở máy trong khi phát, ghi Audio state và Playback trước và sau.
   Nếu bị ngắt, xác nhận chỉ phát lại sau thao tác Play mới.
4. Thử thay hoặc rút thiết bị âm thanh. Ghi điều quan sát được và thao tác
   phục hồi. Không coi việc chuyển tab là bằng chứng ngắt audio.
