# RSK-006a · Kiểm chứng playback trên Chromium, Firefox và WebKit

Status: draft

Blocked by: RSK-009a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Dùng consumer của đúng ứng viên để kiểm tra từng engine. Tách hành vi playback khỏi các phép đo chỉ hỗ trợ Chromium.

## Tiêu chí nghiệm thu

- [ ] Ghi browser, phiên bản, hệ điều hành, SHA và integrity. Kiểm tra Play đầu, live update, volume ramp, Stop, gián đoạn và phát lại chủ động.
- [ ] Lưu kết quả theo từng engine và bằng chứng lỗi. Không coi WebKit tự động là Safari thật hoặc coi test bị bỏ qua là đạt.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments
