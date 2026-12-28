# Mood Buddy · Nhận diện biểu cảm

## FER+ (Microsoft)

[ONNX Model Zoo](https://github.com/onnx/models/blob/main/validated/vision/body_analysis/emotion_ferplus/README.md) · [trọng số opset 8](https://media.githubusercontent.com/media/onnx/models/main/validated/vision/body_analysis/emotion_ferplus/model/emotion-ferplus-8.onnx) · [MIT](../public/models/FERPlus-LICENSE.txt).

- Tệp gốc `public/models/emotion-ferplus-8.onnx`, SHA-256 `a2a2ba6a335a3b29c21acb6272f962bd3d47f84952aaffa03b60986e04efa61c`.
- Đầu vào `Input3`, float32 NCHW [1,1,64,64]. Cắt theo khung mặt trên video gốc, thu về 64 × 64, chuyển RGB sang xám bằng round(0,299R + 0,587G + 0,114B). Giữ thang 0–255, bỏ alpha. Không chia 255 hoặc chuẩn hóa thêm.
- Đầu ra `Plus692_Output_0`, float32 [1,8]. Theo thứ tự từ 0 đến 7 là neutral, happiness, surprise, sadness, anger, disgust, fear, contempt.
- Softmax trên cả tám điểm. Chỉ nhận nhãn đứng đầu. Vui (1) cần ít nhất 60%. Bình thường (0) cần ít nhất 60% và điểm Buồn dưới 20%. Buồn (3) cần ít nhất 50% và cao hơn lớp thứ hai ít nhất 12 điểm phần trăm. Còn lại trả unknown. Ba điểm hiển thị được phép có tổng dưới 100%. Ngưỡng ban đầu do dự án chọn, chưa hiệu chỉnh với học sinh. Điểm không phản ánh chắc chắn cảm xúc thật.
- [Bộ kiểm thử gốc](https://media.githubusercontent.com/media/onnx/models/main/validated/vision/body_analysis/emotion_ferplus/model/emotion-ferplus-8.tar.gz) cung cấp hai TensorProto trong tests/. Chạy npm test để đối chiếu cả tám điểm bằng ONNX Runtime Web WASM, sai số tuyệt đối dưới 0,00001. Đây là kiểm tra tính tương thích, chưa đo độ chính xác trên người thật.

## BlazeFace Short Range (Google)

[Thông tin và giấy phép](https://huggingface.co/litert-community/MediaPipe-FaceDetector-BlazeFace-Short-Range) · [trọng số FP16 v1](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite) · [Apache 2.0](../public/models/Apache-2.0.txt).

- Tệp gốc `public/models/blaze.tflite`, SHA-256 `b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f`.
- MediaPipe FaceDetector xử lý ảnh và giải mã hộp mặt. Chỉ phân tích khi phát hiện đúng một mặt nằm trọn trong hình với điểm phát hiện từ 0,6. Góc nghiêng, che mặt và ánh sáng có thể làm sai kết quả.
- Mô hình và WASM được phục vụ cùng ứng dụng. Khung hình chỉ xử lý trong trình duyệt. Phiên suy luận được dùng lại trong trang. Không lưu ảnh hay lịch sử.

## Nhận diện liên tục

Web Worker nhận một khung hình tại một thời điểm. Sau khi có kết quả, ứng dụng chờ 250 ms trước khi lấy khung tiếp theo, tối đa 4 lần/giây. Cần ba dự đoán liên tiếp cùng nhãn trước khi hiển thị nhãn mới. Các thanh dùng điểm của khung đã được chấp nhận gần nhất. Khi không đủ điều kiện nhận diện, ứng dụng xóa ngay điểm và nhãn cũ. Đóng Góc chia sẻ sẽ không mở lại hộp thoại nếu nhãn Buồn vẫn giữ nguyên.

## Kiểm tra nhầm lẫn giữa Buồn và Bình thường

Thử ngưỡng trên các hàng sad và neutral thuộc PublicTest trong [FER2013 Enhanced](https://huggingface.co/datasets/abhilash88/fer2013-enhanced/blob/main/test.parquet), đối chiếu riêng trên PrivateTest. Dùng pixels xám 48 × 48 phóng lên 64 × 64. Không dùng hàng Training. Kết quả trên PrivateTest trước và sau thay đổi như sau.

| Nhãn mẫu | Số ảnh | Trả Buồn | Trả Bình thường |
| --- | ---: | ---: | ---: |
| Buồn | 96 | 11 → 17 | 48 → 38 |
| Bình thường | 98 | 0 → 1 | 88 → 79 |

Đây là phép thử ảnh đơn với nhãn FER2013, không đánh giá phát hiện mặt, lọc theo thời gian hoặc webcam tại trường. Cách mới tăng số trường hợp không kết luận. Mô hình vẫn bỏ sót nhiều biểu cảm buồn. Không dùng kết quả để kết luận tâm trạng của học sinh.
