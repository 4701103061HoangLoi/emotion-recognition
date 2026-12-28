# Mood Buddy

Mood Buddy dùng React, TypeScript và Vite. MediaPipe BlazeFace tìm khuôn mặt, FER+ và MobileFaceNet chạy bằng ONNX Runtime Web để ước tính biểu cảm. Xem [nguồn, giấy phép và giới hạn mô hình](docs/model-card.md).

## Chạy tại trường

Dùng Node.js 20.19+ hoặc 22.12+. Trên máy trình diễn, chạy lần lượt trong thư mục dự án.

```sh
npm ci
npm test
npm run preview
```

Mở http://localhost:4173 và giữ terminal chạy. Lần cài đặt đầu cần Internet. Sau khi build, ứng dụng, phông chữ, WASM và mô hình đều nằm trong `dist/`. Có thể ngắt Internet và tiếp tục dùng máy chủ cục bộ. Không mở trực tiếp index.html bằng file://. Khi phát triển, dùng `npm run dev` và http://localhost:5173.

## Trình diễn

- [Kịch bản 45 giây và lời dẫn khi camera gặp sự cố](docs/demo-script.md)
- [Danh sách kiểm tra tại trường](docs/testing-checklist.md)

Nhấn **Bật camera**, cấp quyền và nhìn thẳng vào ống kính. AI tự phân tích ngay khi camera và mô hình sẵn sàng. Các thanh điểm xuất hiện từ khung hình đủ rõ đầu tiên. Để xác nhận nhãn, AI cần hai dự đoán liên tiếp cùng nhãn đạt từ 70%, hai lần nhận diện Buồn có thêm tín hiệu chuyển động đồng thuận, hoặc ba dự đoán cùng nhãn trong bốn lần gần nhất. Nếu Buddy đã thấy mặt nhưng chưa rõ biểu cảm, hãy giữ nét mặt trong giây lát hoặc chọn thủ công. Ba thanh có thể cộng lại dưới 100% vì các mô hình còn có những lớp khác. Điểm mô hình không cho biết chắc cảm xúc thật. Ánh sáng, khoảng cách và góc mặt có thể làm sai kết quả.

Nhấn **Đúng** để giữ kết quả, **Tiếp tục** để phân tích lại hoặc **Chọn lại** để chuyển sang thủ công. Có thể chọn thủ công ngay cả khi AI đang tải. Sau 12 giây chờ khởi động hoặc 5 giây không nhận được phản hồi khi đang chạy, ứng dụng báo lỗi và cho phép thử lại bằng cách tắt rồi bật camera.

## Camera và quyền riêng tư

Hình ảnh được xử lý trên thiết bị, không tải lên máy chủ. Ứng dụng không dùng micro, không lưu ảnh, video, lựa chọn hay lịch sử. Cần localhost hoặc HTTPS và trình duyệt hiện đại hỗ trợ Web Worker, OffscreenCanvas, WebAssembly và camera. AI tạm dừng khi mở Góc chia sẻ hoặc xác nhận kết quả. Camera vẫn bật trong lúc tạm dừng. Nhấn **Tắt camera**, **Đặt lại** hoặc chọn thủ công để tắt hẳn. Nếu AI không tải được, có thể dùng ngay ba nút chọn.

## Kiểm tra

- `npm test` kiểm tra kiểu, build, chạy FER+ với mẫu tham chiếu, kiểm tra MobileFaceNet và phép căn mặt và thử giao diện với DOM, webcam và Worker mô phỏng.
- Khi máy chủ preview đang chạy ở cổng 4173, dùng `CHROMIUM_PATH=$(which chromium) npm run test:browser` trên Linux để kiểm tra trình duyệt với camera giả, chặn yêu cầu ngoài máy chủ cục bộ và thử lỗi tải mô hình.
- Trước buổi diễn, thử máy chiếu 1280×720, phím Tab và Esc, quyền camera, rút webcam và kiểm tra đèn tắt. Thử ngoại tuyến, nhiều khoảng cách, ánh sáng yếu và ngược sáng.
