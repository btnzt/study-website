# Kiểm thử website bằng Playwright

Yêu cầu Node.js 22.13 trở lên và pnpm 11. Trên máy mới, chạy các lệnh sau từ thư mục gốc của repo.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test
```

Trong Windows PowerShell, có thể dùng `pnpm.cmd` nếu terminal chặn script `.ps1`. Trên Linux, thêm `--with-deps` vào lệnh cài Chromium nếu máy thiếu thư viện hệ thống.

Playwright tự khởi động máy chủ cục bộ tại `127.0.0.1:4178` để phục vụ `dist/`. Các kịch bản chạy trên Chromium với kích thước desktop và mô phỏng Pixel 7.

| Kịch bản | Kết quả mong đợi |
| --- | --- |
| Mở 7 trang | Mỗi trang tải được, có tiêu đề chính và không phát sinh lỗi JavaScript hoặc lỗi tải tài nguyên cục bộ. |
| Hiển thị trang chủ | Logo, banner và hai phông chữ tiếng Nhật được tải. Ảnh banner nằm dưới tiêu đề trên mobile. |
| Điều hướng | Menu desktop và mobile mở được trang danh sách dự án. Phím Escape đóng menu mobile. |
| Hộp thoại | Hộp thoại khảo sát và FAQ mở, đóng được. Nút tư vấn truyền đúng dịch vụ đã chọn. |
| Tin tức | Bộ lọc cập nhật danh sách và số kết quả. |
| Dự án | Đổi tab ảnh bằng bàn phím, phóng to ảnh và mở biểu mẫu với đúng ngữ cảnh dự án. |
| Tư vấn | Lọc đúng cửa hàng theo khu vực, kiểm tra trường bắt buộc, xem lại và sửa dữ liệu mẫu. Biểu mẫu dừng trước bước gửi. |

- `pnpm test --project=chromium-mobile` chạy riêng nhóm mobile.
- `pnpm test tests/contact.spec.js` chạy riêng kịch bản tư vấn.
- `pnpm test:ui` mở giao diện chạy và gỡ lỗi.
- `pnpm test:report` mở báo cáo HTML sau khi chạy.
