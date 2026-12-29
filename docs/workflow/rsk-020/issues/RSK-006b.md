# RSK-006b · Kiểm tra nghe và phục hồi trên thiết bị thật

Status: pending

Blocked by: RSK-009a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Đánh giá Safari thật, iOS và Android bằng đúng ứng viên. Ghi kết quả độc lập với kiểm thử trình duyệt tự động.

## Tiêu chí nghiệm thu

- [ ] Ghi thiết bị, OS, browser, SHA, integrity, Play đầu, Stop, cập nhật, âm ngân, reverb, ramp và click/pop. Thử sleep/lock, đổi thiết bị và phục hồi bằng thao tác mới.
- [ ] Đánh dấu chưa kiểm chứng cho môi trường thiếu. Không tự mở rộng phạm vi hỗ trợ. Thiếu bằng chứng bắt buộc phải được nêu trong kết luận 009b.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

ed58454 · Windows chưa nhận iPad qua USB, chưa có Android trong adb devices. Chưa có kết quả nghe thật, thử sleep/lock hay thay thiết bị. Kết quả WebKit trên máy tính không thay thế các lượt kiểm tra này.
