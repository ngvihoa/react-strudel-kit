# RSK-006b · Kiểm tra nghe và phục hồi trên thiết bị thật

Status: resolved

Blocked by: RSK-009a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi v1.1

Ngày 29/12/2026, chủ dự án điều chỉnh riêng RSK-006b xuống **một thiết bị thật**. Dùng iPad hiện có qua Wi-Fi để thử đúng ứng viên. Thay đổi này thay thế yêu cầu về số thiết bị trong đặc tả và kế hoạch v1. Mac, iPhone và Android nằm ngoài phạm vi nghiệm thu. Giữ nguyên các tình huống nghe và phục hồi trên iPad.

## Tiêu chí nghiệm thu

- [x] Chọn một thiết bị thật để kiểm tra. Chủ dự án có iPad trên cùng mạng Wi-Fi.
- [x] Ghi nhận xác nhận chung của chủ dự án cho [RC.2](../qa-rc.2.md#thiết-bị-thật) trên iPad. Đóng ticket theo xác nhận này.
- [x] Ghi nhận người dùng đã thử trên iPad, gồm khóa/mở màn hình và đổi đầu ra âm thanh. Chủ dự án chấp nhận kết quả hiện có cho bản chính thức.
- [x] Tách kết quả nghe khỏi kiểm thử tự động. Ghi phần chưa xác minh trong 009b và không suy rộng kết quả iPad sang nền tảng khác.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

2026-12-30 · Đính chính cho [0.2.0](../qa-0.2.0.md). Chủ dự án xác nhận đã thử cả khóa/mở màn hình và đổi đầu ra trên iPad và duyệt dùng lại kết quả. Nhật ký cũ không tách từng thao tác hay phiên bản iPadOS. Các ghi chú theo từng RC bên dưới mô tả thông tin tại thời điểm ghi.

2026-12-29 23:44 ICT · Chủ dự án trả lời “xác nhận” khi được đề nghị chốt kết quả iPad cho RC.2 tại `687de6f`. Không có kết quả riêng cho từng thao tác. Nhật ký máy chủ tạm không ghi nhận lượt tải từ thiết bị khác nên không thể đối chiếu độc lập phiên thử với gói đã phục vụ. Giữ mục chi tiết chưa đánh dấu. Đã đóng máy chủ và kiểm tra cổng không còn lắng nghe.

2026-12-29 · Chủ dự án xác nhận “RSK-006b chỉ cần một thiết bị là đủ rồi”. Đã đủ thiết bị. Kết quả Play và Stop trước đây thuộc RC.0 và RC.1. Phần còn mở là kết quả trên iPad với [RC.2](../qa-rc.2.md).

2026-12-29 · [RC.2](../qa-rc.2.md) tại `687de6f`. Chủ dự án có cùng iPad qua Wi-Fi. Đã mở tạm demo của đúng gói, chưa có xác nhận nghe trên bản này. Chưa có Mac, iPhone hay Android để kiểm tra. Giữ trạng thái một phần.

2026-12-29 22:06 ICT · Người dùng thử lại [RC.1](../qa-rc.1.md) từ `cc7147b` trên cùng iPad. Sau lần đầu bị timeout, trang mở được và chạy được. Người dùng báo kết quả nghe và khóa màn hình giống buổi chiều. Ghi nhận Play có tiếng và Stop tắt theo đối chiếu với lần trước. Chưa có mô tả cụ thể hành vi sau khóa, Update, ramp, reverb, click/pop hoặc đổi đầu ra. Còn thiếu phiên bản iPadOS và trình duyệt, macOS Safari, iPhone và Android. Đã đóng trang LAN, giữ nguyên firewall.

2026-12-29 · Người dùng thử consumer React 19.3.0 của ed58454 qua Wi-Fi trên iPad và xác nhận “Có tiếng, Stop tắt được”. Đã kiểm tra integrity trước khi mở trang. Xem [báo cáo QA](../qa-rc.0.md) để đối chiếu SHA, integrity và các tình huống chưa xác minh. Không suy ra kết quả iPhone và Android từ iPad.

Người dùng sau đó báo “đã test” mà chưa nêu kết quả từng thao tác. Chỉ Play và Stop có kết luận đạt. Chưa có kết quả Safari trên macOS. Đã đóng máy chủ tạm trên mạng nội bộ, không thay đổi firewall.
