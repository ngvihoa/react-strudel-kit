# RSK-009a · Đóng gói ứng viên thử nghiệm có thể truy xuất nguồn

Status: resolved

Blocked by: RSK-001, RSK-004, RSK-002, RSK-003b

Nguồn: [Đặc tả v1](../spec-v1.md) · [Kế hoạch v1](../tickets-v1.md)

## Phạm vi và kết quả

Chốt bản thử sau khi kiểm tra công cụ, quy trình đóng gói và hai thay đổi runtime. Tạo tarball cục bộ để đo và thử thiết bị, chưa đưa lên npm.

## Tiêu chí nghiệm thu

- [x] Kiểm tra version chưa dùng, đồng bộ lockfile, rà contract, migration từ 0.1.1 và CHANGELOG. Xác minh commit sạch, SHA, integrity, danh sách file và nội dung README/CHANGELOG thực tế trong gói.
- [x] Kiểm tra React 18/19 trên đúng artifact, loại trừ tài liệu nội bộ, script, fixture và test. Lưu bằng chứng bên ngoài gói để 005 và 006 dùng lại.

Áp dụng các yêu cầu chung trong kế hoạch v1.

## Comments

2026-12-30 · [RC.2 sau cập nhật tài liệu](../qa-rc.2.md) từ cây sạch `d945041`. Gói có SHA-512 mới. Chỉ README và CHANGELOG thay đổi. Kiểm tra cả bốn ví dụ, cài từ cùng gói trên Windows và Linux với React 18/19. Mô phỏng phát hành thành công.

2026-12-29 · [RC.2](../qa-rc.2.md) từ cây sạch `687de6f`. Đã đối chiếu version, SHA-512, 54 file và nội dung consumer. Windows và Linux đạt với React 18/19. Chỉ mô phỏng phát hành.

2026-12-29 · [RC.1](../qa-rc.1.md) từ cây sạch `cc7147b` sửa khởi tạo audio và ngân sách stream. Giữ bản cũ để đối chiếu, không publish.

2026-12-29 · ed5845471161f4b52f586320bfee58bf394be495 sạch. npm view xác nhận latest 0.1.1, chưa có 0.2.0-rc.0. Node 24.15.0 Windows, npm run test:package đạt với React 18.3.1 và 19.3.0. Đã kiểm 54 file và đối chiếu README/CHANGELOG từ tarball. artifacts/package-validation.json ghi sha512-pjTX4R7RCuqoGNROOFKPolEl8fB1wM/6FMdX/3qJjYkj0C43OAx40+vLSetje22snXEIjuAftyx2gcLfmvv7rg==. Bản consumer tĩnh dùng React 19.3.0. Không phát hành.
