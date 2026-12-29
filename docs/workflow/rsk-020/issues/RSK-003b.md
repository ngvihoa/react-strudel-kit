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

10/10 test assets và React 18/19 consumer trên Chromium đạt. Đã kiểm tra 2 slot chung, trần 64 MiB encoded, 128 MiB PCM, rollback sau lỗi đăng ký và hủy chờ riêng từng caller. Các mức tính theo payload, không đo đỉnh bộ nhớ decoder.
