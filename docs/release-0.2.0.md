# Kế hoạch và tiến độ 0.2.0

Cập nhật 2026-12-30. Đây là kế hoạch phát triển/phát hành trong repository;
contract dành cho người tích hợp nằm trong [usage guide](usage.md), chi tiết
triển khai và phép đo nằm trong [audio integration](audio-integration.md).

## Trạng thái hiện tại

Ứng viên cục bộ hiện tại là [0.2.0-rc.2](workflow/rsk-020/qa-rc.2.md)
từ `d945041` trên nhánh `work/rsk-020`. Sau khi cập nhật tài liệu, chỉ
README và CHANGELOG trong gói khác bản `687de6f`. Dùng đúng SHA-512 mới.
Xem [hướng dẫn nâng cấp](usage.md#upgrade-from-011) và
[ví dụ chạy trên trang API](../src/content/OutputExample.tsx).
Chủ dự án đã xác nhận chung cho iPad và đóng
[RSK-006b](workflow/rsk-020/issues/RSK-006b.md). Các tình huống nghe và
phục hồi riêng lẻ chưa có kết quả chi tiết. Máy này chưa đăng nhập npm.
Chưa phát hành.

## Mốc lịch sử trên main

| Phần | Trạng thái đã xác minh ngày 2026-11-17 |
| --- | --- |
| Source trên `main` | [`e70654b`](https://github.com/ngvihoa/react-strudel-kit/commit/e70654b4847a6d558ee364ba0179e566bda55376), `feat: expose master output and interruption controls` |
| Version trong package | `0.2.0-m0.1`, prototype prerelease |
| npm | `latest: 0.1.1`; chưa có `0.2.0-m0.1`, `0.2.0` hoặc tag `next` |
| Kiểm thử tự động | [Hosted CI](https://github.com/ngvihoa/react-strudel-kit/actions/runs/44072809487) thành công trên đúng commit source |
| Quyết định phát hành | Chưa phát hành 0.2; đề xuất thử qua tag `next` trước stable |

Push code lên `main` không publish npm: workflow hiện chỉ kiểm thử và lưu artifact.
App cài `react-strudel-kit` từ npm vẫn nhận bản `0.1.1`; API dưới đây chỉ có trong
source/tarball prerelease cho đến khi phát hành. Chưa đặt ngày phát hành stable;
tiến độ phụ thuộc các điều kiện hoàn thành bên dưới.

## Phạm vi đã triển khai

- [x] Thêm `masterVolume` và `setMasterVolume(value, { rampMs })` vào `useStrudel()`:
  âm lượng chung 0–1, ramp tuyến tính 0–2000 ms, mặc định 50 ms. Đặt trước Play
  chỉ lưu lựa chọn, không khởi tạo audio.
- [x] Thêm `audioState`, `interruptionCount` và `getAudioClock()` để quan sát
  AudioContext thực; operation `status` vẫn là trạng thái thao tác playback.
- [x] Stop/replacement cô lập output Superdough cũ, gồm effect tails; Play sau
  dùng output mới trong cùng realtime context. Nguồn cũ có thể chạy hết trong
  im lặng, không phải mọi native source đều được hủy ngay.
- [x] Gián đoạn context hủy playback đang chờ/đang chạy, giữ lựa chọn volume,
  không tự khởi động lại khi context chạy tiếp; cần Play mới từ user gesture.
  Context đã đóng cần reload trang.
- [x] `prepareAssets(catalog, { signal })` tải, decode và đăng ký sample HTTP(S),
  deduplicate và cho retry khi lỗi; không resume hay tự phát nhạc. Giới hạn
  64 ID trong vòng đời trang, 16 MiB encoded bytes mỗi asset; ID không đổi URL,
  abort chỉ hủy việc chờ của caller.
- [x] Bổ sung public types, compile-time API checks, unit tests, packaged-consumer
  audio checks, usage và release notes cho các API mới.

API mở rộng thuộc entrypoint `react-strudel-kit/react`. Output contract áp dụng
cho controller Superdough mặc định; output tùy biến bên ngoài không nằm trong
phạm vi này. Dependency vẫn pin `@strudel/web@1.3.0` và `@strudel/mini@1.2.6`.

## Bằng chứng kiểm thử

Ghi nhận local ngày 2026-11-05 trong [audio integration](audio-integration.md#verification)
được giữ nguyên như lịch sử. Ngày 2026-11-17 đã đối chiếu thêm kết quả hosted CI
trên `e70654b`, không chỉ dựa vào ghi nhận cũ:

| Kiểm tra trong hosted CI | Kết quả |
| --- | --- |
| Lint và typecheck | Qua |
| Vitest | 23 files / 203 tests qua |
| Tarball consumer độc lập | React 18.3.1 và 19.3.0 qua declarations bundler/NodeNext, README, production build và playback |
| Production learning site | 58 Chromium tests qua |
| Tarball được kiểm thử | `react-strudel-kit@0.2.0-m0.1`, 54 files; chưa publish npm |

Packaged-consumer checks bao gồm held tone/reverb, mute/restore, output retirement,
rapid intents, suspend/resume/close, khôi phục bằng Play mới và sample preparation.
Chúng không thay thế việc nghe thực tế, thử thiết bị hay kiểm tra ổn định dài hạn.
Kết quả này gắn với commit đã nêu; release candidate có thay đổi phải chạy lại.

## Các bước còn lại

### 1. Chốt contract và kiểm chứng trước prerelease

- [x] Rà soát public API, error/abort semantics và thay đổi Stop/interruption
  so với `0.1.1`; ghi migration notes cho người tích hợp.
- [ ] Nghe Play/Stop, thay pattern và volume ramps, nhất là tiếng giữ lâu và
  reverb; ghi nhận click/pop thay vì suy luận từ phép đo silence.
- [x] [Phiên 60 phút RC.1](workflow/rsk-020/qa-rc.1.md#phiên-60-phút) đạt
  367 vòng và 36 lần ngắt, đã rà context, output, nguồn và JS heap.
  Ngân sách sample được kiểm tra riêng bằng unit test và consumer.
- [ ] Thử sleep/lock và rút/đổi thiết bị audio; ghi trạng thái quan sát được,
  lỗi và cách người dùng phục hồi. Hiện chưa chứng nhận các tình huống này.
- [x] Chọn iPad làm thiết bị nghiệm thu duy nhất cho RSK-006b. Mac, iPhone
  và Android chưa được kiểm chứng và không chặn nghiệm thu. Giữ nguyên
  kiểm tra tự động Chromium, Firefox và WebKit của RSK-006a.
- [ ] Ghi phép đo peak/loudness nếu muốn đưa ra cam kết tương ứng; hiện chưa có
  chứng nhận true peak, loudness hay chuyển đoạn không click.

### 2. Chuẩn bị candidate và phát hành thử — đề xuất tag `next`

- [x] Đối chiếu phiên bản còn trống cho RC.2, đồng bộ version, lockfile và
  changelog. Cần kiểm tra lại registry trước khi phát hành.
- [x] Chạy đầy đủ lint, unit, typecheck, site browser và tarball consumers theo
  [release guide](release-plan.md#kiểm-tra-trước-khi-phát-hành), từ commit sạch.
- [x] Xem file list tarball và nội dung README/CHANGELOG thực tế; loại internal
  docs, agent instructions, tests, fixtures, scripts và tooling configs.
- [x] Lưu source commit, integrity và consumer matrix của đúng artifact đã thử;
  kiểm tra publish dry-run trên artifact đó.
- [ ] Khi thực hiện release npm, publish đúng tarball với `--tag next`, giữ
  `latest` ở `0.1.1`; sau đó xác minh registry và cài lại bằng
  `npm run test:package -- --registry` tại checkout cùng version.
- [ ] Cập nhật tiến độ, version/tag và link bằng chứng sau khi registry xác nhận.

Đây là kế hoạch phát hành tiếp theo, chưa phải một lần publish đã thực hiện.
Quy trình tarball consumer tự lấy version từ package manifest; không dùng lệnh
ví dụ `0.1.1` trong lịch sử release để phát hành candidate 0.2.

### 3. Tích hợp và ổn định prerelease

- [ ] Thử trong app consumer thực qua package/tarball đã xác minh, dùng public
  entrypoint; ghi lỗi và giới hạn theo từng môi trường, không patch Strudel
  trong `node_modules` của consumer.
- [ ] Xử lý lỗi tìm được, cập nhật contract/docs/tests cùng nhau và chạy lại
  kiểm tra cho từng candidate; không coi CI của `e70654b` là bằng chứng cho sửa đổi mới.
- [ ] Hoàn tất kiểm chứng ở bước 1 trong phạm vi hỗ trợ đã công bố, hoặc ghi
  rõ giới hạn còn lại và quyết định chấp nhận chúng trước khi chốt stable.

### 4. Phát hành 0.2.0 stable

- [ ] Chốt phạm vi hỗ trợ, migration notes và consumer changelog cho `0.2.0`.
- [ ] Đổi version thành `0.2.0`, đồng bộ lockfile, commit và kiểm thử lại đúng
  tarball stable từ checkout sạch, gồm việc rà README/file list lần cuối.
- [ ] Publish artifact đã thử với tag `latest`; cài lại từ registry và đối chiếu
  integrity, types, build, playback trên React 18/19.
- [ ] Gắn tag Git `v0.2.0` tại commit nguồn sau khi registry/consumer xác nhận;
  cập nhật release status và bằng chứng trong repository.

## Những tính năng chưa nằm trong phạm vi 0.2.0 này

Chưa đưa pause/resume transport, seek, beat/bar-quantized update, automatic fade
transition/crossfade, offline rendering/export, tự phân tích dependency trong raw
code, sample browser hay cam kết chạy nhạc nền mobile vào kế hoạch triển khai này.
Volume ramp không đồng nghĩa với crossfade; context clock không phải API seek.
Các nhu cầu đó cần quyết định phạm vi và kiểm chứng riêng.

Việc duyệt chất âm website ở bản 0.1 không tự động chứng nhận output lifecycle
mới. Không tăng dependency Strudel hoặc mở rộng compatibility chỉ từ CI Chromium.
