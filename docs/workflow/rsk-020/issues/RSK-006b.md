# RSK-006b · Kiểm tra nghe và phục hồi trên thiết bị thật

Status: partial

Blocked by: RSK-009a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Đánh giá Safari thật, iOS và Android bằng đúng ứng viên. Ghi kết quả độc lập với kiểm thử trình duyệt tự động.

## Tiêu chí nghiệm thu

- [ ] Ghi thiết bị, OS, browser, SHA, integrity, Play đầu, Stop, cập nhật, âm ngân, reverb, ramp và click/pop. Thử sleep/lock, đổi thiết bị và phục hồi bằng thao tác mới.
- [x] Đánh dấu chưa kiểm chứng cho môi trường thiếu. Không tự mở rộng phạm vi hỗ trợ. Thiếu bằng chứng bắt buộc phải được nêu trong kết luận 009b.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

Bản [RC.1](../qa-rc.1.md) thay đổi khởi tạo audio và bộ nhớ sample. Chưa có kiểm thử thiết bị thật trên đúng bản này.

2026-12-29 · Người dùng thử consumer React 19.3.0 của ed58454 qua Wi-Fi trên iPad và xác nhận “Có tiếng, Stop tắt được”. Đã kiểm tra integrity trước khi mở trang. Xem [báo cáo QA](../qa-rc.0.md) để đối chiếu SHA, integrity và các tình huống chưa xác minh. Không suy ra kết quả iPhone và Android từ iPad.

Người dùng sau đó báo “đã test” mà chưa nêu kết quả từng thao tác. Chỉ Play và Stop có kết luận đạt. Chưa có kết quả Safari trên macOS. Đã đóng máy chủ tạm trên mạng nội bộ, không thay đổi firewall.
