# RSK-003b · Giới hạn tài nguyên dùng chung cho nhiều lần tải sample

Status: resolved

Blocked by: RSK-003a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Áp dụng ngân sách cho dữ liệu encoded đang đọc và decoded giữ lại, cùng giới hạn tải và giải mã giữa các batch. Dùng bộ đếm của luồng đọc ở 003a.

## Tiêu chí nghiệm thu

- [x] Ghi rõ mức giới hạn, đơn vị, cách tính và lỗi. Đo số tác vụ đồng thời và tổng dữ liệu được giữ khi các batch chồng nhau, kể cả một lần vượt ngân sách sau decode. Không cam kết bộ nhớ đỉnh của decoder trình duyệt.
- [x] Kiểm tra 64 ID và ID thứ 65, URL bất biến, dùng chung yêu cầu trùng, giải phóng khi lỗi, retry và abort một caller trong khi caller khác tiếp tục. Không tự phát hoặc resume.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

2026-12-29 · [RC.1](../qa-rc.1.md) tại `cc7147b` thay giới hạn cũ bằng 64 MiB chung cho cả dữ liệu đang đọc và blob. Các test header/stream mới tái hiện lỗi trước sửa và đạt sau sửa, gồm hoàn lại phần khai thừa và lỗi khởi tạo runtime. `npm test -- --run` đạt 231/231 trên Node 24.15.0 Windows.

10/10 test assets và React 18/19 consumer trên Chromium đạt. Đã kiểm tra 2 slot chung, trần 64 MiB encoded, 128 MiB PCM, rollback sau lỗi đăng ký và hủy chờ riêng từng caller. Các mức tính theo payload, không đo đỉnh bộ nhớ decoder.

2026-12-29 · Kiểm tra lại runtime ed58454 trên Windows, Node 24.15.0 bằng `npm test -- --run` (228/228) và `npm run typecheck`. Sau khi giữ 48 MiB, hai batch cùng đọc stream có Content-Length đúng 16 MiB. Chỉ một batch được đăng ký, batch kia nhận RangeError. Kiểm tra riêng hai caller cùng chờ một fetch, một caller abort, caller còn lại vẫn hoàn tất với đúng một lần giải mã. Trần 64 MiB áp dụng cho catalog. Hai slot có thể đọc thêm tổng cộng 32 MiB trước khi xét ngân sách catalog. Xem [phân tích giới hạn](../qa-rc.0.md#ngân-sách-sample).
