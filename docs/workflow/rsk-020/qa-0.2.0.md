# React Strudel Kit 0.2.0 · 30/12/2026

[0.2.0 trên npm](https://www.npmjs.com/package/react-strudel-kit/v/0.2.0) là
bản mặc định của `npm install react-strudel-kit`. Registry ghi nhận bản này lúc
00:57:45 ngày 30/12/2026 (ICT). Tag `latest` trỏ tới `0.2.0`, còn `next` giữ
[0.2.0-rc.2](qa-rc.2.md). Xem [hướng dẫn nâng cấp](../../usage.md#upgrade-from-011).

## Gói đã phát hành

- Commit sạch `3df7436e4f5f33d4bb821f73ae81281520bae9a7` trên `work/rsk-020`.
- `react-strudel-kit-0.2.0.tgz` có 54 tệp, 79.847 byte.
- Integrity `sha512-I40gxBr/SJ0KcT/WRkoq/IwUNe2G/y9dDBhrLmsjY42bkAM0lKjoaffwksj94hwj4TS/Bv1A/wify1VkSt1tBg==`.
- Đã mở danh sách tệp, README và CHANGELOG trong tarball. So với RC.2 đã
  phát hành từ `d945041`, 51 tệp giống từng byte. Ba tệp thay đổi là README,
  CHANGELOG và package.json. Chỉ trường version thay đổi trong manifest.
  API, mã chạy, khai báo kiểu, dependency và giấy phép giữ nguyên.
- Tự rà soát `140b890..3df7436` theo quy ước repo và yêu cầu phát hành.
  Không có tài liệu nội bộ, bộ kiểm thử hay công cụ phát triển trong gói.

## Kiểm tra trước khi phát hành

Windows, Node 24.15.0, npm 10.8.2, TypeScript 6.0.3 và Vite 8.4.6.

| Lệnh | Kết quả trên 0.2.0 |
| --- | --- |
| `npm run lint` | Đạt |
| `npm test -- --run --maxWorkers=2` | 236/236 trên 24 tệp |
| `npm audit --audit-level=high` và `npm audit --omit=dev` | Cả hai trả về 0 lỗ hổng |
| `npm run test:package` | Cài tarball vào ứng dụng độc lập với React 18.3.1 và 19.3.0, kiểm tra types bundler/NodeNext, ví dụ README, build, Play, Update, Stop và unmount |
| `node scripts/audio-qa.mjs matrix chromium` và `node scripts/audio-qa.mjs matrix firefox` | Đạt trên Chromium 156.0.8078.4 và Firefox 157.0 |
| `node scripts/audio-qa.mjs smoke` | Đạt 7 vòng trên Chromium |
| `npm run test:e2e` | 63/63 Chromium. Playwright chạy `npm run build`, gồm typecheck và prerender. Vite cảnh báo chunk trên 500 kB |

## Phạm vi QA được duyệt

Chủ dự án yêu cầu “Phát hành 0.2.0 làm latest” khi xác nhận dùng lại kết quả
QA 60 phút và iPad cho bản chính thức. Quyết định này dành riêng cho 0.2.0.

- Đã xem lại [phiên 60 phút RC.1](qa-rc.1.md#phiên-60-phút). Qua 367 vòng
  với 36 lần mô phỏng gián đoạn, có một context, 0 output sau Stop và 0 lỗi.
  Sau 20 phút, mức thấp nhất của JS heap theo từng khoảng dao động 7,59–7,71 MB.
  Phép đo không bao gồm toàn bộ bộ nhớ native. Không chạy lại bài 60 phút.
- [RSK-006b](issues/RSK-006b.md) dùng một iPad. Chủ dự án xác nhận đã thử
  âm thanh, khóa/mở màn hình và đổi đầu ra trong đợt RC. Đã ghi nhận kết quả
  này cho 0.2.0. Không có phiên thử mới trên thiết bị và không suy diễn hành
  vi chi tiết từ xác nhận chung. Chưa xác minh riêng trên macOS, iPhone và Android.
- Kết quả WebKit Linux WPE/GTK thuộc [RC.2](qa-rc.2.md). Lần này chỉ chạy
  lại Chromium và Firefox trên Windows. Không cam kết phát nền hoặc tự phát lại.

## Xác minh trên npm

Lần chạy thử với `--dry-run --json` trả về đúng SHA-512. Sau khi xác thực
bằng trình duyệt, dùng npm 11.6.2 phát hành chính tarball đã kiểm tra.

```sh
npm publish ./artifacts/react-strudel-kit-0.2.0.tgz --access public --tag latest --ignore-scripts --registry=https://registry.npmjs.org/
```

[Metadata công khai](https://registry.npmjs.org/react-strudel-kit/0.2.0)
khớp integrity. Đã kiểm tra bản mặc định bằng `npm view react-strudel-kit version dist-tags --json --prefer-online`.
Cài `npm install react-strudel-kit` trong thư mục trống cũng nhận đúng 0.2.0
và SHA-512 trong lockfile. `npm run test:package -- --registry` trên checkout sạch đã cài lại từ npm
không dùng phiên đăng nhập, kiểm tra integrity, types, README, build và playback
trên React 18.3.1 và 19.3.0. Bản đóng gói lại giống hệt bản phát hành.
Metadata cục bộ nằm ở `artifacts/stable-0.2.0-release/package-validation.json`
và `artifacts/package-registry-0.2.0.json`.

Đã khôi phục cấu hình repo và đăng xuất phiên npm tạm. Không tạo tag Git,
push GitHub, chạy hosted CI hay triển khai website.
