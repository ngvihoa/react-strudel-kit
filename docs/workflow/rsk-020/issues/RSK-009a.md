# RSK-009a · Đóng gói ứng viên thử nghiệm có thể truy xuất nguồn

Status: draft

Blocked by: RSK-001, RSK-004, RSK-002, RSK-003b

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Chốt bản thử sau khi kiểm tra công cụ, quy trình đóng gói và hai thay đổi runtime. Tạo tarball cục bộ để đo và thử thiết bị, chưa đưa lên npm.

## Tiêu chí nghiệm thu

- [ ] Kiểm tra version chưa dùng, đồng bộ lockfile, rà contract, migration từ 0.1.1 và CHANGELOG. Xác minh commit sạch, SHA, integrity, danh sách file và nội dung README/CHANGELOG thực tế trong gói.
- [ ] Kiểm tra React 18/19 trên đúng artifact, loại trừ tài liệu nội bộ, script, fixture và test. Lưu bằng chứng bên ngoài gói để 005 và 006 dùng lại.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments
