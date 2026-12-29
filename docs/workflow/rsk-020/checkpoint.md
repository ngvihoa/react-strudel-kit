# Tạm dừng RSK-020 · 29/12/2026, 16:46 ICT

> Đây là mốc lịch sử. Đã tiếp tục lúc 21:58 ICT cùng ngày. Xem
> [phiên 60 phút RC.1](qa-rc.1.md#phiên-60-phút) và
> [báo cáo RC.2](qa-rc.2.md) để biết kết quả sau mốc này.

Theo yêu cầu của chủ dự án, đã dừng cả hai tiến trình QA và đóng máy chủ
thử iPad. Không còn bài đo chạy nền. Chưa push, merge, tạo PR hay publish.

Nhánh `work/rsk-020`, ứng viên `0.2.0-rc.1` từ cây sạch
`cc7147b13e0863670d5f37cdb4691a45dc8c3852`. Các commit sau chỉ cập nhật
hồ sơ. Xem [báo cáo RC.1](qa-rc.1.md) và [kế hoạch đã duyệt](tickets-v1.md).

- Đạt lint, typecheck, build, 231/231 unit, 62/62 E2E và hai lần audit
  không có cảnh báo. Gói đạt React 18/19 trên Windows và Linux.
- [RSK-005](issues/RSK-005.md) còn thiếu phiên 60 phút liên tục. Đã ghi
  179 vòng trong 1.761.263 ms (29 phút 21 giây), 17 lần gián đoạn, 1 context,
  0 output sau Stop và chưa ghi nhận lỗi. Phép đo bộ nhớ riêng giữ 4
  WorkletPendingTasks ở cả ba mốc 50, 250, 500 vòng. Chưa đo mốc 750.
- [RSK-006a](issues/RSK-006a.md) đạt Chromium và Firefox. WebKit Windows
  thiếu AudioContext, WPE và GTK Linux lỗi Play đầu do số kênh tối đa bằng 0.
- [RSK-006b](issues/RSK-006b.md) thiếu kiểm tra thiết bị trên RC.1.
  iPad chỉ xác nhận Play và Stop trên [RC.0](qa-rc.0.md).
- [RSK-009b](issues/RSK-009b.md) chưa kết luận cuối. Hiện chưa đủ điều kiện phát hành.

## Khi tiếp tục

1. Đối chiếu SHA và integrity trong `artifacts/package-validation.json` với
   báo cáo RC.1. Giữ nguyên tarball và consumer đã kiểm tra. Bản sao log
   thô, manifest và tarball ở `artifacts/checkpoint-20261229-1646/` trên
   máy này. Log thô còn ghi `running` tại mẫu cuối vì đã dừng giữa chừng.
2. Dùng Node 24.15.0, chạy riêng `node scripts/audio-qa.mjs hour` từ đầu
   rồi `node scripts/audio-hour-report.mjs`. Không cộng dồn phiên cũ.
   Nếu cần mốc 750, chạy riêng `node scripts/audio-memory.mjs --profile`.
   Tránh chạy đồng thời nhiều tác vụ nặng vì máy từng thiếu bộ nhớ ảo.
3. Ghi kết quả thực tế, cập nhật review và QA cục bộ, hoàn tất báo cáo
   009b kể cả khi còn thiếu thiết bị. Không tự phát hành.
