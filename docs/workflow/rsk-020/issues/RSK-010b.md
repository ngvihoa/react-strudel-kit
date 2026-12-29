# RSK-010b · Mở mọi ví dụ có pattern chạy được từ Learn, Cookbook và Examples

Status: resolved

Blocked by: RSK-010a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Dùng lại luồng giữ nháp đã kiểm chứng ở 010a cho các khối có pattern. Loại trừ JSX và đoạn thiếu ngữ cảnh.

## Tiêu chí nghiệm thu

- [x] Đối chiếu danh sách khối hợp lệ ở cả ba nhóm. Kiểm tra từng nhóm với output thực, thao tác bàn phím, quay lại nháp, không autoplay. Khối không chạy được không có nút mở.
- [x] Kiểm tra 375, 768 và 1440 px, không tràn ngang. Giữ URL, prerender và điều hướng cũ.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

5 test Vitest cho Learn, Cookbook, Examples và storage đạt. Đã bổ sung kiểm tra nút ở mọi Player trong các bài và hai đoạn pattern đứng riêng (Tempo, House hook). Đang chạy toàn bộ E2E cho 4 kích thước.

2026-12-29 · npm run test:e2e trên ed58454 với Chromium 156.0.8078.4 chạy độc lập đạt 62/62. Cả 28 route qua kiểm tra ở 375/768/1440/1920 px, không có Player trong bài thiếu đường dẫn. Lần chạy đầu bị gián đoạn khi đang chạy và một lần trang đích không tải được khi build đồng thời.
