# Kiểm tra trước buổi diễn

Dùng đúng laptop, webcam, máy chiếu và vị trí sân khấu dự kiến. Các ô dưới đây dành cho người chạy thử tại trường. Không ghi tên, hình ảnh hay kết quả cá nhân.

## Trước khi ra sân khấu

- [ ] Chạy `npm ci` khi có mạng. Chạy `npm test`, sau đó `npm run preview`. Dùng http://localhost:4173 và giữ cửa sổ terminal mở.
- [ ] Ngắt Wi-Fi và mạng dây. Mở trang trong cửa sổ riêng tư mới, cấp quyền camera, chờ kết quả. Thử tải lại khi vẫn ngắt mạng. Nếu lỗi, kiểm tra máy chủ cục bộ và thư mục dist.
- [ ] Đặt máy chiếu 1280×720, trình duyệt 100%, toàn màn hình. Từ cuối phòng, kiểm tra tên biểu cảm, điểm, nút tắt camera và lời thoại. Dùng Tab, Enter và Esc.
- [ ] Cho phép camera trên đúng địa chỉ trình diễn. Đóng ứng dụng khác dùng webcam. Thử bật, tắt, bật lại và kiểm tra đèn. Không cần cấp quyền micro.

## Kiểm tra nhận diện

- [ ] Thử lần lượt nét mặt tự nhiên, cười và hạ khóe miệng kết hợp nhướng phần trong lông mày. Kiểm tra AI tự chạy ngay sau khi bật camera, không yêu cầu thêm thao tác. Chỉ cúi đầu hoặc chớp mắt không được tự kích hoạt Góc chia sẻ.


- [ ] Thử ánh sáng đều, nắng gắt, thiếu sáng và ngược sáng. Khi khó nhận diện, xoay người về phía nguồn sáng hoặc đổi vị trí camera.
- [ ] Thử với vài tình nguyện viên lần lượt, ở khoảng 0,5 m, 1 m và 1,5 m. Giữ trọn mặt trong khung. Kiểm tra độ ổn định khi mỉm cười và khi thả lỏng mặt.
- [ ] Rời khung rồi thử hai người cùng xuất hiện. Khi máy không thấy đúng một mặt, nhãn và điểm cũ phải biến mất.
- [ ] Thử **Đúng**, **Tiếp tục**, **Chọn lại** và ba nút thủ công. Khi chọn thủ công, đèn camera phải tắt và không hiện điểm AI.
- [ ] Chọn **Buồn**, thử từ chối chia sẻ, mở lại, chọn chủ đề, dừng bài thở và đóng hộp thoại. Đặt lại trước lượt tiếp theo.

## Dự phòng

- [ ] Thử chặn quyền, rút webcam và mở khi camera bận. Kiểm tra thông báo, chọn thủ công ngay, sau đó khôi phục quyền và kết nối.
- [ ] Diễn tập [kịch bản](demo-script.md) hai lần có bấm giờ, một lần có camera và một lần chỉ chọn thủ công. Mỗi lượt 30–60 giây.
- [ ] Nếu AI hoặc thiết bị chưa ổn định, dùng chế độ thủ công và nói rõ nguồn lựa chọn. Sau buổi diễn nhấn **Đặt lại**, đóng trình duyệt rồi dừng máy chủ bằng Ctrl+C.
