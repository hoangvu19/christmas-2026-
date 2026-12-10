# Merry Christmas 2026

Được xây dựng bởi Hoàng Vũ với sự hỗ trợ của ChatGPT và OpenAI Codex.

Trải nghiệm Giáng Sinh tương tác bằng React, Vite và Three.js. Cây thông có hơn 12.000 hạt ánh sáng trên desktop và hơn 6.000 hạt trên thiết bị di động. Kéo để xoay cây, chạm vào hộp quà để đọc lời chúc hoặc chọn nút pháo hoa để thắp sáng bầu trời.

Website dùng font và ảnh cục bộ. Web Audio phát giai điệu truyền thống “We Wish You a Merry Christmas” sau khi người xem bật nhạc. Cây thông có ảnh dự phòng khi WebGL 2 không khả dụng và trang hỗ trợ tùy chọn giảm chuyển động của thiết bị. Website không cần API, biến môi trường hay dịch vụ tính phí.

## Chạy trên máy

Cần Node.js 22.12+ hoặc 24.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Triển khai tự động trên Vercel

Import repository `hoangvu19/christmas-2026-` bằng Git Integration của Vercel. Chọn nhánh `main` làm Production Branch và giữ Root Directory ở thư mục gốc. `vercel.json` dùng preset Vite, cài bằng `npm ci`, chạy `npm run build` và xuất bản từ `dist`.

Sau khi kết nối Git, Vercel tự tạo Preview Deployments cho các nhánh tính năng và triển khai Production từ `main`. Có thể dùng gói Hobby cho dự án cá nhân.
