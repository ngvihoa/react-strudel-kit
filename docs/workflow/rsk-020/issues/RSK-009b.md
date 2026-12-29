# RSK-009b · Kết luận mức sẵn sàng của bản thử 0.2.0

Status: resolved

Blocked by: RSK-005, RSK-006a, RSK-006b

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Tổng hợp các báo cáo trên đúng gói 009a, kể cả mục chưa đo được. Báo cáo có thể kết luận chưa đủ điều kiện. Không publish, push, merge hoặc đổi tag.

## Tiêu chí nghiệm thu

- [x] Đối chiếu SHA và integrity, chạy lint, typecheck, unit, build, E2E, audit, kiểm tra tarball và mô phỏng publish cục bộ. Nếu ứng viên thay đổi, làm mới các bằng chứng chịu ảnh hưởng.
- [x] Ghi điều kiện còn thiếu, phân biệt lỗi, chưa kiểm chứng và đạt. Nếu được yêu cầu phát hành riêng sau này, chỉ dùng đúng tarball đã thử với next, xác minh registry và giữ nguyên latest.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

2026-12-30 · Theo lệnh phát hành riêng của chủ dự án, đã [phát hành RC.2](../qa-rc.2.md#phát-hành-npm) từ `d945041` với tag `next`. Giữ `latest` ở 0.1.1. Chủ dự án chấp nhận ngoại lệ cho hai mục QA âm thanh riêng lần này. Đã khôi phục cấu hình ban đầu.

2026-12-30 · Đã kiểm tra [gói cập nhật tài liệu](../qa-rc.2.md) tại `d945041`. Giữ giới hạn bằng chứng thiết bị và thời lượng cũ. Chưa đăng nhập npm, chưa chạy hosted CI và chưa phát hành.

2026-12-29 23:44 ICT · Chủ dự án xác nhận chung cho iPad trên [RC.2](../qa-rc.2.md#thiết-bị-thật). Đã đóng RSK-006b, giữ nguyên các giới hạn về bằng chứng từng thao tác. Chưa phát hành. Máy này chưa đăng nhập npm, bài 60 phút thuộc RC.1 và kiểm tra thiết bị chi tiết vẫn chưa đủ dữ liệu.

2026-12-29 · Theo [RSK-006b v1.1](RSK-006b.md#phạm-vi-v11), chỉ cần kết quả trên iPad với RC.2. Không yêu cầu thêm Mac, iPhone hoặc Android. Chờ xác nhận nghe và phục hồi trên iPad.

2026-12-29 · [Báo cáo RC.2](../qa-rc.2.md) cho `687de6f`. Đạt 235 unit test, 62 E2E, kiểm tra gói trên Windows/Linux và audio trên Chromium, Firefox, WebKit Linux. Giữ kết quả 60 phút ở RC.1 theo yêu cầu. **Chưa đủ điều kiện phát hành** vì RSK-006b còn thiếu bằng chứng thiết bị thật.

2026-12-29 · Hoàn thành [báo cáo RC.1](../qa-rc.1.md) cho `cc7147b`. **Chưa đủ điều kiện phát hành.** RSK-005 đạt đủ 60 phút. RSK-006a lỗi Play đầu trên WebKit Linux. RSK-006b có kết quả iPad cơ bản, thiếu các phép thử thiết bị còn lại. Không push, publish hoặc đổi tag.
