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

2026-12-29 · [RC.2](../qa-rc.2.md) tại `687de6f`. Chủ dự án có cùng iPad qua Wi-Fi. Đã mở tạm demo của đúng gói, chưa có xác nhận nghe trên bản này. Chưa có Mac, iPhone hay Android để kiểm tra. Giữ trạng thái một phần.

2026-12-29 22:06 ICT · Người dùng thử lại [RC.1](../qa-rc.1.md) từ `cc7147b` trên cùng iPad. Sau lần đầu bị timeout, trang mở được và chạy được. Người dùng báo kết quả nghe và khóa màn hình giống buổi chiều. Ghi nhận Play có tiếng và Stop tắt theo đối chiếu với lần trước. Chưa có mô tả cụ thể hành vi sau khóa, Update, ramp, reverb, click/pop hoặc đổi đầu ra. Còn thiếu phiên bản iPadOS và trình duyệt, macOS Safari, iPhone và Android. Đã đóng trang LAN, giữ nguyên firewall.

2026-12-29 · Người dùng thử consumer React 19.3.0 của ed58454 qua Wi-Fi trên iPad và xác nhận “Có tiếng, Stop tắt được”. Đã kiểm tra integrity trước khi mở trang. Xem [báo cáo QA](../qa-rc.0.md) để đối chiếu SHA, integrity và các tình huống chưa xác minh. Không suy ra kết quả iPhone và Android từ iPad.

Người dùng sau đó báo “đã test” mà chưa nêu kết quả từng thao tác. Chỉ Play và Stop có kết luận đạt. Chưa có kết quả Safari trên macOS. Đã đóng máy chủ tạm trên mạng nội bộ, không thay đổi firewall.
