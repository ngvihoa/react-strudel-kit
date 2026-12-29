# RSK-010a · Mở ví dụ Cookbook trong Editor và giữ bản nháp

Status: resolved

Blocked by: Không

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Tạo luồng Open in Playground đầu tiên từ một pattern có slider trong Cookbook. Mở bản làm việc riêng, cho phép quay về bản nháp đã lưu.

## Tiêu chí nghiệm thu

- [x] Đổi slider bằng bàn phím, mở editor, so sánh với Strudel output hiện tại. Chuyển trang dừng tiếng, chưa nhấn Play thì không chạy code.
- [x] Chỉnh ví dụ rồi quay về bản nháp nguyên vẹn. Kiểm tra khi localStorage hoạt động và khi không khả dụng, bao gồm bản nháp trong phiên.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

Vitest kiểm tra thay slider, bản nháp lưu và bản nháp trong phiên khi storage bị chặn. Playwright Chromium mở Kick bằng Enter, dừng phát, kiểm tra output, sửa ví dụ rồi quay về nháp. Không đưa code vào URL.
