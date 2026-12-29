# Kế hoạch ticket v1 · React Strudel Kit 0.2.0

[Đặc tả v1](spec-v1.md) · SHA-256 `287e46aa22aad5b4c0aa35a0a89c596a12aa81e6edd1eeaa5426686b97bb9998`

10 mục ưu tiên được chia thành 14 ticket cục bộ. Hậu tố a/b giữ liên hệ với mục gốc.
Bảng dưới là thứ tự ưu tiên khi triển khai tuần tự. Nếu một mục bị chặn, chọn mục
tiếp theo đã đủ điều kiện. Chỉ cột phụ thuộc quyết định việc nào phải xong trước.

| Ticket | Kết quả | Phụ thuộc trực tiếp |
| --- | --- | --- |
| [RSK-001](issues/RSK-001.md) | Khắc phục cảnh báo dependency và kiểm tra trên CI | Không |
| [RSK-004](issues/RSK-004.md) | Kiểm thử cùng một gói trên Windows và Linux | Không |
| [RSK-002](issues/RSK-002.md) | Cho phép Play mới khi lần chuẩn bị cũ bị treo | Không |
| [RSK-003a](issues/RSK-003a.md) | Ngừng tải ngay khi sample vượt 16 MiB | Không |
| [RSK-003b](issues/RSK-003b.md) | Giới hạn tài nguyên dùng chung cho nhiều lần tải sample | [RSK-003a](issues/RSK-003a.md) |
| [RSK-007](issues/RSK-007.md) | Tra cứu đúng phiên bản API useStrudel | [RSK-003b](issues/RSK-003b.md) |
| [RSK-008](issues/RSK-008.md) | Điều khiển âm lượng đầu ra và phục hồi trong Playground | Không |
| [RSK-010a](issues/RSK-010a.md) | Mở ví dụ Cookbook trong Editor và giữ bản nháp | Không |
| [RSK-010b](issues/RSK-010b.md) | Mở mọi ví dụ có pattern chạy được từ Learn, Cookbook và Examples | [RSK-010a](issues/RSK-010a.md) |
| [RSK-009a](issues/RSK-009a.md) | Đóng gói ứng viên thử nghiệm có thể truy xuất nguồn | [RSK-001](issues/RSK-001.md), [RSK-004](issues/RSK-004.md), [RSK-002](issues/RSK-002.md), [RSK-003b](issues/RSK-003b.md) |
| [RSK-005](issues/RSK-005.md) | Đo độ ổn định trong phiên phát 60 phút | [RSK-009a](issues/RSK-009a.md) |
| [RSK-006a](issues/RSK-006a.md) | Kiểm chứng playback trên Chromium, Firefox và WebKit | [RSK-009a](issues/RSK-009a.md) |
| [RSK-006b](issues/RSK-006b.md) | Kiểm tra nghe và phục hồi trên thiết bị thật | [RSK-009a](issues/RSK-009a.md) |
| [RSK-009b](issues/RSK-009b.md) | Kết luận mức sẵn sàng của bản thử 0.2.0 | [RSK-005](issues/RSK-005.md), [RSK-006a](issues/RSK-006a.md), [RSK-006b](issues/RSK-006b.md) |

## Đồ thị phụ thuộc

```mermaid
flowchart LR
  R001["001"]
  R004["004"]
  R002["002"]
  R003a["003a"]
  R003a["003a"] --> R003b["003b"]
  R003b["003b"] --> R007["007"]
  R008["008"]
  R010a["010a"]
  R010a["010a"] --> R010b["010b"]
  R001["001"] --> R009a["009a"]
  R004["004"] --> R009a["009a"]
  R002["002"] --> R009a["009a"]
  R003b["003b"] --> R009a["009a"]
  R009a["009a"] --> R005["005"]
  R009a["009a"] --> R006a["006a"]
  R009a["009a"] --> R006b["006b"]
  R005["005"] --> R009b["009b"]
  R006a["006a"] --> R009b["009b"]
  R006b["006b"] --> R009b["009b"]
```

- 001, 004, 002, 003a, 008 và 010a có thể bắt đầu độc lập sau khi kế hoạch được duyệt. Ưu tiên 001 trước.
- 009a tạo gói để thử nghiệm. Có thể chuẩn bị kịch bản sớm nhưng 005, 006a và 006b cần đúng gói đó để ghi kết quả.
- 009b cần báo cáo của cả ba phép kiểm chứng. Nếu thiếu thiết bị, ghi rõ phần chưa thử. Hoàn thành báo cáo không đồng nghĩa đủ điều kiện phát hành.
- 007, 008 và 010 chỉ thay đổi website, không chặn đóng gói thư viện. Nếu website hoặc gói thay đổi sau kiểm tra, chạy lại phần QA liên quan trên revision cuối.

## Yêu cầu chung

- Mỗi ticket có file riêng để cập nhật trạng thái và bằng chứng. Phạm vi, phụ thuộc và tiêu chí được cố định trong kế hoạch này. Nếu thay đổi yêu cầu, trình phiên bản mới.
- Ghi lệnh, phiên bản môi trường, revision và kết quả thực tế. Phân biệt thử tự động, mô phỏng, kiểm tra thủ công và phần chưa xác minh.
- Giữ UI tiếng Anh, URL, SEO, prerender, ví dụ từ mã nguồn thật và quy tắc audio của repo. Với thay đổi giao diện, kiểm tra bàn phím, dừng phát khi đổi trang, không tràn ngang tại 375, 768 và 1440 px.
- Chỉ làm lần lượt trong repo. Không tự đăng issue, push, merge, publish npm hay bật bảo trì PR.

## Phạm vi và nghiệm thu theo ticket

### RSK-001 · Khắc phục cảnh báo dependency và kiểm tra trên CI

Cập nhật công cụ và lockfile trong phạm vi các cảnh báo đã ghi nhận. Giữ nguyên các bản Strudel đã ghim.

- Cài sạch trên Node phù hợp README và ghi phiên bản. Đối chiếu npm audit trước và sau để xác nhận hết 13 cảnh báo đã nêu. npm audit --omit=dev không còn cảnh báo.
- CI trả mã lỗi với mức high hoặc critical. Kiểm tra cấu hình, lint, typecheck, unit và build trên lockfile mới.

### RSK-004 · Kiểm thử cùng một gói trên Windows và Linux

Sửa gọi npm, so sánh đường dẫn, đọc ví dụ README từ gói và dọn thư mục tạm. Không thay đổi API thư viện.

- Kiểm thử LF và CRLF đều nhận đủ ba ví dụ hiện tại. Thiếu một ví dụ phải làm kiểm tra thất bại. Kiểm tra dọn thư mục sau thành công và giữ chẩn đoán khi lỗi.
- Ghi kết quả npm run test:package không dùng bản vá tạm trên Windows và Linux. React 18/19 dùng đúng integrity, không dùng workspace link. Kiểm tra bundler, NodeNext, build và vòng đời playback. Không suy ra kết quả Linux từ Windows.

### RSK-002 · Cho phép Play mới khi lần chuẩn bị cũ bị treo

Cô lập tác vụ cũ trên transport dùng chung. Giữ Stop tức thời, update không khởi động lại và yêu cầu thao tác người dùng để phát.

- Giữ promise prepare của Play hoặc Update, Stop rồi Play mới. Lần mới phải phát trước khi thả promise. Thử cả hoàn tất muộn và lỗi muộn, đối chiếu pattern, output, lỗi và trạng thái mới.
- Lặp lại với interruption và unmount cuối. Không tự phát lại, không cho hai tác vụ ghi đè cùng scheduler. Kiểm tra cả transport giả lập và Play/Stop trên trình duyệt.

### RSK-003a · Ngừng tải ngay khi sample vượt 16 MiB

Giới hạn dữ liệu đọc cho từng sample HTTP(S), kể cả khi header thiếu hoặc sai. Giữ hành vi retry.

- Dùng stream đếm chunk. Header quá lớn bị từ chối trước khi đọc. Nếu vượt mức khi đọc, hủy stream ngay ở chunk vượt, không đọc đến cuối hay gọi decode.
- Kiểm tra đúng 16 MiB được qua bước đọc, vượt một byte bị từ chối. Có thể thử lại sau lỗi mà không giữ bản ghi hỏng.

### RSK-003b · Giới hạn tài nguyên dùng chung cho nhiều lần tải sample

Áp dụng ngân sách cho dữ liệu encoded đang đọc và decoded giữ lại, cùng giới hạn tải và giải mã giữa các batch. Dùng bộ đếm của luồng đọc ở 003a.

- Ghi rõ mức giới hạn, đơn vị, cách tính và lỗi. Đo số tác vụ đồng thời và tổng dữ liệu được giữ khi các batch chồng nhau, kể cả một lần vượt ngân sách sau decode. Không cam kết bộ nhớ đỉnh của decoder trình duyệt.
- Kiểm tra 64 ID và ID thứ 65, URL bất biến, dùng chung yêu cầu trùng, giải phóng khi lỗi, retry và abort một caller trong khi caller khác tiếp tục. Không tự phát hoặc resume.

### RSK-007 · Tra cứu đúng phiên bản API useStrudel

Bổ sung masterVolume, setMasterVolume, audioState, interruptionCount, getAudioClock và prepareAssets trên API Reference. Dùng giới hạn sample đã chốt ở 003b.

- Kiểm tra đối chiếu tự động với public types. Ví dụ lấy từ nguồn chạy thật. Kiểm tra giá trị mặc định, giới hạn, lỗi, abort và cách phục hồi.
- Phân biệt rõ latest và bản thử theo registry tại lúc kiểm tra. Xác minh trang prerender và ví dụ qua typecheck, test site và trình duyệt.

### RSK-008 · Điều khiển âm lượng đầu ra và phục hồi trong Playground

Mixer dùng master volume của hook đã có. Giữ gain từng track, tránh nhân gain hai lần. Hiển thị hướng dẫn khi bị gián đoạn hoặc context đã đóng.

- Khi dừng, đổi volume không khởi tạo audio. Khi phát, đổi volume tác động lên âm ngân mà không gọi lại play hoặc update pattern. Kiểm tra mức âm và điều khiển track riêng.
- Kiểm tra Mixer, Editor, Docs và quay lại. Không bất ngờ mất tiếng hoặc phát lại. Sau gián đoạn yêu cầu Play mới, khi đã đóng hướng dẫn reload.

### RSK-010a · Mở ví dụ Cookbook trong Editor và giữ bản nháp

Tạo luồng Open in Playground đầu tiên từ một pattern có slider trong Cookbook. Mở bản làm việc riêng, cho phép quay về bản nháp đã lưu.

- Đổi slider bằng bàn phím, mở editor, so sánh với Strudel output hiện tại. Chuyển trang dừng tiếng, chưa nhấn Play thì không chạy code.
- Chỉnh ví dụ rồi quay về bản nháp nguyên vẹn. Kiểm tra khi localStorage hoạt động và khi không khả dụng, bao gồm bản nháp trong phiên.

### RSK-010b · Mở mọi ví dụ có pattern chạy được từ Learn, Cookbook và Examples

Dùng lại luồng giữ nháp đã kiểm chứng ở 010a cho các khối có pattern. Loại trừ JSX và đoạn thiếu ngữ cảnh.

- Đối chiếu danh sách khối hợp lệ ở cả ba nhóm. Kiểm tra từng nhóm với output thực, thao tác bàn phím, quay lại nháp, không autoplay. Khối không chạy được không có nút mở.
- Kiểm tra 375, 768 và 1440 px, không tràn ngang. Giữ URL, prerender và điều hướng cũ.

### RSK-009a · Đóng gói ứng viên thử nghiệm có thể truy xuất nguồn

Chốt bản thử sau khi kiểm tra công cụ, quy trình đóng gói và hai thay đổi runtime. Tạo tarball cục bộ để đo và thử thiết bị, chưa đưa lên npm.

- Kiểm tra version chưa dùng, đồng bộ lockfile, rà contract, migration từ 0.1.1 và CHANGELOG. Xác minh commit sạch, SHA, integrity, danh sách file và nội dung README/CHANGELOG thực tế trong gói.
- Kiểm tra React 18/19 trên đúng artifact, loại trừ tài liệu nội bộ, script, fixture và test. Lưu bằng chứng bên ngoài gói để 005 và 006 dùng lại.

### RSK-005 · Đo độ ổn định trong phiên phát 60 phút

Chạy bài thử lặp lại được trên ứng viên đã đóng gói, thay pattern, ramp volume và lặp Play/Stop. Tách thử nhanh khỏi kết quả đủ 60 phút.

- Ghi thời gian, SHA, integrity, browser, số vòng, lỗi, realtime context, output đang nối, nguồn còn chạy và xu hướng bộ nhớ nếu đo được.
- Xác minh không tạo thêm realtime context, không tích lũy output, không hồi âm cũ sau Stop. Điều tra tăng trưởng kéo dài, ghi rõ chỉ số không đo được.

### RSK-006a · Kiểm chứng playback trên Chromium, Firefox và WebKit

Dùng consumer của đúng ứng viên để kiểm tra từng engine. Tách hành vi playback khỏi các phép đo chỉ hỗ trợ Chromium.

- Ghi browser, phiên bản, hệ điều hành, SHA và integrity. Kiểm tra Play đầu, live update, volume ramp, Stop, gián đoạn và phát lại chủ động.
- Lưu kết quả theo từng engine và bằng chứng lỗi. Không coi WebKit tự động là Safari thật hoặc coi test bị bỏ qua là đạt.

### RSK-006b · Kiểm tra nghe và phục hồi trên thiết bị thật

Đánh giá Safari thật, iOS và Android bằng đúng ứng viên. Ghi kết quả độc lập với kiểm thử trình duyệt tự động.

- Ghi thiết bị, OS, browser, SHA, integrity, Play đầu, Stop, cập nhật, âm ngân, reverb, ramp và click/pop. Thử sleep/lock, đổi thiết bị và phục hồi bằng thao tác mới.
- Đánh dấu chưa kiểm chứng cho môi trường thiếu. Không tự mở rộng phạm vi hỗ trợ. Thiếu bằng chứng bắt buộc phải được nêu trong kết luận 009b.

### RSK-009b · Kết luận mức sẵn sàng của bản thử 0.2.0

Tổng hợp các báo cáo trên đúng gói 009a, kể cả mục chưa đo được. Báo cáo có thể kết luận chưa đủ điều kiện. Không publish, push, merge hoặc đổi tag.

- Đối chiếu SHA và integrity, chạy lint, typecheck, unit, build, E2E, audit, kiểm tra tarball và mô phỏng publish cục bộ. Nếu ứng viên thay đổi, làm mới các bằng chứng chịu ảnh hưởng.
- Ghi điều kiện còn thiếu, phân biệt lỗi, chưa kiểm chứng và đạt. Nếu được yêu cầu phát hành riêng sau này, chỉ dùng đúng tarball đã thử với next, xác minh registry và giữ nguyên latest.
