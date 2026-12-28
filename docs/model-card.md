# Mood Buddy · Nhận diện biểu cảm

## FER+ (Microsoft)

[ONNX Model Zoo](https://github.com/onnx/models/blob/main/validated/vision/body_analysis/emotion_ferplus/README.md) · [trọng số opset 8](https://media.githubusercontent.com/media/onnx/models/main/validated/vision/body_analysis/emotion_ferplus/model/emotion-ferplus-8.onnx) · [MIT](../public/models/FERPlus-LICENSE.txt).

- Tệp gốc `public/models/emotion-ferplus-8.onnx`, SHA-256 `a2a2ba6a335a3b29c21acb6272f962bd3d47f84952aaffa03b60986e04efa61c`.
- Đầu vào `Input3`, float32 NCHW [1,1,64,64]. Cắt theo khung mặt trên video gốc, thu về 64 × 64, chuyển RGB sang xám bằng round(0,299R + 0,587G + 0,114B). Giữ thang 0–255, bỏ alpha. Không chia 255 hoặc chuẩn hóa thêm.
- Đầu ra `Plus692_Output_0`, float32 [1,8]. Theo thứ tự từ 0 đến 7 là neutral, happiness, surprise, sadness, anger, disgust, fear, contempt.
- Softmax trên cả tám điểm. Chỉ nhận nhãn đứng đầu. Vui (1) cần ít nhất 60%. Bình thường (0) cần ít nhất 60% và điểm Buồn dưới 20%. Buồn (3) cần ít nhất 50% và cao hơn lớp thứ hai ít nhất 12 điểm phần trăm. Còn lại trả unknown. Ba điểm hiển thị được phép có tổng dưới 100%. Ngưỡng ban đầu do dự án chọn, chưa hiệu chỉnh với học sinh. Điểm không phản ánh chắc chắn cảm xúc thật.
- [Bộ kiểm thử gốc](https://media.githubusercontent.com/media/onnx/models/main/validated/vision/body_analysis/emotion_ferplus/model/emotion-ferplus-8.tar.gz) cung cấp hai TensorProto trong tests/. Chạy npm test để đối chiếu cả tám điểm bằng ONNX Runtime Web WASM, sai số tuyệt đối dưới 0,00001. Đây là kiểm tra tính tương thích, chưa đo độ chính xác trên người thật.

## Kiểm tra chéo với Progressive Teacher (MobileFaceNet)

[OpenCV Zoo](https://github.com/opencv/opencv_zoo/tree/main/models/facial_expression_recognition) · [tệp ONNX](https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/facial_expression_recognition/facial_expression_recognition_mobilefacenet_2022july.onnx) · [Apache 2.0](../public/models/Apache-2.0.txt) · [mã tham chiếu](https://github.com/opencv/opencv_zoo/blob/main/models/facial_expression_recognition/facial_fer_model.py).

- Tệp gốc lưu tại `public/models/mobilefacenet.onnx`, SHA-256 `4f61307602fc089ce20488a31d4e4614e3c9753a7d6c41578c854858b183e1a9`.
- Đầu vào `data` float32 [1,3,112,112], RGB chia 127,5 rồi trừ 1. Căn mặt bằng phép xoay, tịnh tiến và co giãn đồng đều. MediaPipe trả tâm miệng nên ứng dụng ghép điểm này với trung điểm hai khóe miệng trong mẫu OpenCV, cùng hai mắt và mũi.
- Đầu ra `label` float32 [1,7] theo thứ tự angry, disgust, fearful, happy, neutral, sad, surprised. Dùng khi FER+ xếp Buồn thứ nhất với điểm dưới 80% hoặc Bình thường thứ nhất với điểm Buồn từ 5%. Nếu thiếu điểm mốc hoặc không tải được mô hình thứ hai, dùng quy tắc FER+ bên trên.
- Khi kiểm tra chéo, chỉ tiếp tục nếu MobileFaceNet cũng xếp Bình thường hoặc Buồn đầu tiên. Lấy trung bình hai phân phối softmax theo tên lớp, coi điểm contempt ở mô hình thứ hai bằng 0. Buồn phải đứng đầu, đạt 50% và hơn lớp kế tiếp ít nhất 10 điểm phần trăm. Bình thường phải đứng đầu, đạt 60% và điểm Buồn dưới 25%. Nếu không, trả unknown.

## BlazeFace Short Range (Google)

[Thông tin và giấy phép](https://huggingface.co/litert-community/MediaPipe-FaceDetector-BlazeFace-Short-Range) · [trọng số FP16 v1](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite) · [Apache 2.0](../public/models/Apache-2.0.txt).

- Tệp gốc `public/models/blaze.tflite`, SHA-256 `b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f`.
- MediaPipe FaceDetector xử lý ảnh và giải mã hộp mặt. Chỉ phân tích khi phát hiện đúng một mặt trong hình (cho phép hộp vượt tối đa 5% mỗi chiều) với điểm phát hiện từ 0,6. Góc nghiêng, che mặt và ánh sáng có thể làm sai kết quả.
- Mô hình và WASM được phục vụ cùng ứng dụng. Khung hình chỉ xử lý trong trình duyệt. Phiên suy luận được dùng lại trong trang. Không lưu ảnh hay lịch sử.

## Face Landmarker

[Google MediaPipe FP16 v1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) · [Thông tin mô hình](https://huggingface.co/litert-community/MediaPipe-FaceLandmarker) · [Apache 2.0](../public/models/Apache-2.0.txt).

- Tệp `public/models/face_landmarker.task`, SHA-256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`. MediaPipe xử lý khung hình và trả hệ số chuyển động. Các hệ số không phải xác suất cảm xúc.
- Xét trực tiếp từng khung hình. Khóe miệng hạ kết hợp với nhướng đầu trong lông mày hoặc với chuyển động đồng thời của môi dưới và mí mắt là tín hiệu kiểm tra chéo. Bỏ qua tín hiệu nếu cười rõ hoặc nhắm mắt.
- Khi có tín hiệu và FER+ xếp Bình thường hoặc Buồn đầu tiên, luôn kiểm tra thêm MobileFaceNet. Nếu MobileFaceNet xếp Buồn đầu tiên với điểm ít nhất 60%, dùng trọng số 70% MobileFaceNet và 30% FER+ trước khi áp dụng các ngưỡng quyết định. Những trường hợp khác giữ cách tính cũ. Không suy ra Buồn chỉ từ chuyển động. Các ngưỡng và trọng số là lựa chọn thử nghiệm, chưa hiệu chuẩn trên webcam thực.

## Nhận diện liên tục

Web Worker nhận một khung hình tại một thời điểm. Chu kỳ lấy mẫu thông thường là 200 ms tính cả suy luận, giảm xuống 150 ms khi chuyển động và MobileFaceNet cùng ủng hộ kết quả Buồn. Chấp nhận hai dự đoán liên tiếp cùng nhãn nếu cả hai đạt từ 70% hoặc đều là Buồn có tín hiệu chuyển động và MobileFaceNet đồng thuận, hoặc ba trong bốn lần gần nhất cùng nhãn với lần hiện tại. Khi mất mặt, thấy nhiều mặt hoặc mặt vượt khung quá 5% theo một chiều, xóa bộ lọc ngay. Một khung chưa rõ biểu cảm vẫn trả unknown nhưng không xóa các phiếu trước nếu còn thấy mặt. Các thanh hiển thị điểm ngay khi khung đầu tiên đủ rõ, trước khi xác nhận nhãn. Khi không đủ điều kiện nhận diện, ứng dụng xóa ngay điểm và nhãn cũ. Đóng Góc chia sẻ sẽ không mở lại hộp thoại nếu nhãn Buồn vẫn giữ nguyên.

## Kiểm tra nhầm lẫn giữa Buồn và Bình thường

Bảng dưới đây đo phiên bản trước khi thêm Face Landmarker. So sánh với bản FER+ đã chỉnh ngưỡng trên các hàng sad và neutral của [FER2013 Enhanced](https://huggingface.co/datasets/abhilash88/fer2013-enhanced/blob/main/test.parquet). Dùng ảnh xám 48 × 48, phóng lên 64 × 64 cho FER+. Với MobileFaceNet, mô phỏng căn mặt bằng cách phóng lên 94 × 94, lặp viền trên 16, dưới 2 và hai bên 9 pixel, lặp kênh xám thành RGB.

| Nhóm | Nhãn | Số ảnh | Trả Buồn trước → sau | Trả Bình thường trước → sau |
| --- | --- | ---: | ---: | ---: |
| PrivateTest | Buồn | 96 | 17 → 26 | 38 → 30 |
| PrivateTest | Bình thường | 98 | 1 → 4 | 79 → 79 |
| PublicTest | Buồn | 113 | 27 → 32 | 45 → 38 |
| PublicTest | Bình thường | 103 | 1 → 4 | 84 → 76 |

Các nhóm đã được dùng khi chọn cách xử lý nên đây là so sánh nội bộ. Ảnh đơn không kiểm tra được căn mặt trực tiếp bằng MediaPipe, độ ổn định theo thời gian hay webcam tại trường. Vẫn bỏ sót nhiều ảnh Buồn và tăng nhận nhầm. Không dùng kết quả để kết luận tâm trạng học sinh.
