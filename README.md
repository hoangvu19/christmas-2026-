# Merry Christmas 2026

Merry Christmas 2026 là website tương tác tái hiện không gian Giáng sinh bằng đồ họa 3D, kết hợp ánh sáng, âm nhạc và những lời chúc dành cho người thân, bạn bè.

## Tính năng nổi bật

- Cây thông 3D với hơn 12.000 hạt ánh sáng trên máy tính và hơn 6.000 hạt trên thiết bị di động.
- Tương tác trực tiếp với cây thông bằng thao tác kéo và xoay.
- Mở hộp quà để khám phá lời chúc Giáng sinh.
- Hiệu ứng pháo hoa và điều khiển nhạc nền.
- Giao diện thích ứng với nhiều kích thước màn hình, hỗ trợ giảm chuyển động và hình ảnh dự phòng khi WebGL 2 không khả dụng.

## Công nghệ sử dụng

React 19, Vite 7, Three.js, WebGL, JavaScript và Vercel.

## Chạy trên máy

Yêu cầu Node.js 22.12+ (nhánh 22) hoặc Node.js 24.

```sh
npm ci
npm run dev
```

Kiểm tra bản build production:

```sh
npm run build
npm run preview
```

## Triển khai

Import repository `hoangvu19/christmas-2026-` bằng Git Integration của Vercel. Chọn nhánh `main` làm Production Branch và giữ Root Directory ở thư mục gốc. `vercel.json` dùng preset Vite, cài bằng `npm ci`, chạy `npm run build` và xuất bản từ `dist`.

## Tác giả

Phạm Đức Hoàng Vũ — Dự án cá nhân, 2026.
