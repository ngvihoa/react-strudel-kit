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

2026-12-29 · [RC.2](../qa-rc.2.md) tại `687de6f` khắc phục lỗi Play đầu. Chromium, Firefox và WebKit WPE/GTK đều đạt trên cùng gói Windows. WebKit Windows thiếu AudioContext nên không đánh dấu đạt cho build đó. Không suy ra kết quả Safari thật.

2026-12-29 · [RC.1](../qa-rc.1.md) tại `cc7147b` cho cùng kết quả. Chromium và Firefox đạt. WebKit không có AudioContext trên Windows, lỗi Play đầu ở cả hai bản Linux.

ed58454 · React 19.3.0, gói và integrity tại RSK-009a. node scripts/audio-qa.mjs matrix trên Windows đạt với Chromium 156.0.8078.4 và Firefox 157.0. WebKit 27.2 Windows thiếu AudioContext. node scripts/audio-qa.mjs matrix webkit trên WSL Ubuntu 26.04 lỗi Channel count cannot be 0 khi Play, destination hiện có 2 kênh nhưng maxChannelCount bằng 0. Không xác nhận Safari. Xem báo cáo QA trong docs/workflow/rsk-020.

2026-12-29 · Kiểm tra lại trên cả WebKit WPE và GTK 27.2, cùng lỗi ở Play. Chromium và Firefox đạt thêm kiểm tra G4, phổ thấp, khôi phục context không tự phát, sample, clock và context đóng. Ma trận tổng thể chưa đạt. Xem [chi tiết](../qa-rc.0.md#kiểm-tra-audio-tự-động).
