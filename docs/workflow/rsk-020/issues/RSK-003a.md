# RSK-003a · Ngừng tải ngay khi sample vượt 16 MiB

Status: resolved

Blocked by: Không

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Giới hạn dữ liệu đọc cho từng sample HTTP(S), kể cả khi header thiếu hoặc sai. Giữ hành vi retry.

## Tiêu chí nghiệm thu

- [x] Dùng stream đếm chunk. Header quá lớn bị từ chối trước khi đọc. Nếu vượt mức khi đọc, hủy stream ngay ở chunk vượt, không đọc đến cuối hay gọi decode.
- [x] Kiểm tra đúng 16 MiB được qua bước đọc, vượt một byte bị từ chối. Có thể thử lại sau lỗi mà không giữ bản ghi hỏng.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

Ba test stream lỗi trước khi sửa và đạt sau khi sửa. 6/6 test assets và typecheck package đạt. Header vượt mức đọc 0 chunk, stream thiếu/sai header dừng ở byte vượt ngưỡng và retry đúng 16 MiB thành công.
