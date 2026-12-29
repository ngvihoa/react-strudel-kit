# RSK-006a · Kiểm chứng playback trên Chromium, Firefox và WebKit

Status: resolved

Blocked by: RSK-009a

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Dùng consumer của đúng ứng viên để kiểm tra từng engine. Tách hành vi playback khỏi các phép đo chỉ hỗ trợ Chromium.

## Tiêu chí nghiệm thu

- [x] Ghi browser, phiên bản, hệ điều hành, SHA và integrity. Kiểm tra Play đầu, live update, volume ramp, Stop, gián đoạn và phát lại chủ động.
- [x] Lưu kết quả theo từng engine và bằng chứng lỗi. Không coi WebKit tự động là Safari thật hoặc coi test bị bỏ qua là đạt.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

ed58454 · React 19.3.0, gói và integrity tại RSK-009a. node scripts/audio-qa.mjs matrix trên Windows đạt với Chromium 156.0.8078.4 và Firefox 157.0. WebKit 27.2 Windows thiếu AudioContext. node scripts/audio-qa.mjs matrix webkit trên WSL Ubuntu 26.04 lỗi Channel count cannot be 0 khi Play, destination hiện có 2 kênh nhưng maxChannelCount bằng 0. Không xác nhận Safari. Xem báo cáo QA trong docs/workflow/rsk-020.
