export const moods = {
  happy: ["Vui", "Happy", "Tuyệt vời! Hãy lan tỏa niềm vui đến mọi người nhé!"],
  sad: [
    "Buồn",
    "Sad",
    "Nếu có điều chưa vui, bạn có thể chia sẻ với người mình tin tưởng nhé!",
  ],
  neutral: [
    "Bình thường",
    "Neutral",
    "Xin chào! Chúc bạn có một ngày học tập thật tốt!",
  ],
};
export type Emotion = keyof typeof moods;
export const topics = {
  "Học tập": [
    "Ai cũng có lúc gặp bài khó. Bạn thử chia nhỏ việc cần làm và nhờ thầy cô giải thích phần chưa hiểu nhé.",
    "Nếu có nhiều bài cùng lúc, hãy chọn một việc có thể làm trong 5 phút. Làm xong rồi hãy chọn việc tiếp theo.",
    "Nếu điểm số làm bạn thất vọng, thử xem lại một câu sai. Bạn có thể hỏi thầy cô “Em nên luyện thêm phần nào ạ?”",
    "Học một mình thấy khó quá thì thử rủ một bạn cùng ôn. Mỗi người chọn một câu rồi giải thích cho nhau nghe.",
  ],
  "Bạn bè": [
    "Hiểu lầm giữa bạn bè có thể khiến mình buồn. Khi sẵn sàng, bạn có thể nói chuyện bình tĩnh hoặc nhờ thầy cô hỗ trợ.",
    "Nếu thấy mình bị bỏ quên, bạn có thể rủ một bạn mà bạn thấy dễ gần “Giờ ra chơi, mình đi cùng bạn được không?”",
    "Nếu một câu đùa khiến bạn khó chịu, bạn có thể nói “Mình không thích bị trêu như vậy. Bạn dừng lại nhé.”",
    "Nếu bị bắt nạt, bạn không có lỗi. Hãy đến chỗ có người lớn và kể ngay với thầy cô hoặc người bạn tin cậy.",
  ],
  "Gia đình": [
    "Nếu có điều khiến bạn lo lắng, hãy tìm một người lớn mà bạn tin tưởng để chia sẻ.",
    "Nếu thấy thoải mái, bạn có thể chọn lúc cả nhà thư thả và hỏi “Con có chuyện muốn kể. Mình nói chuyện một lát được không ạ?”",
    "Khi khó nói thành lời, thử viết vài dòng cho người thân mà bạn tin tưởng. Bạn tự chọn lúc muốn đưa cho họ đọc.",
    "Nếu người lớn trong nhà bất đồng, bạn không cần đứng ra phân xử. Bạn có thể tìm thầy cô để trò chuyện riêng.",
  ],
  "Không rõ lý do": [
    "Đôi khi mình buồn mà chưa biết vì sao. Bạn có thể cho mình chút thời gian để hiểu cảm giác ấy.",
    "Bạn thử thả lỏng vai, đặt hai chân xuống sàn rồi để ý ba âm thanh xung quanh mình nhé.",
    "Nếu thích vẽ, thử chọn một màu giống tâm trạng lúc này và vẽ vài nét tùy ý. Bạn có thể giữ bức vẽ cho riêng mình.",
    "Bạn có thể nhờ một người bạn ngồi cùng. Chỉ cần nói “Hôm nay mình hơi buồn, ngồi với mình một lát nhé?”",
  ],
  "Chuyện khác": [
    "Cảm ơn bạn đã muốn chia sẻ. Bạn có thể tìm một người bạn tin tưởng để trò chuyện thêm.",
    "Nếu muốn được lắng nghe, bạn có thể nói trước “Lúc này mình chỉ muốn kể thôi, bạn nghe mình một chút nhé?”",
    "Bạn thử chọn một việc nhỏ mình thích, như đọc vài trang truyện hoặc đi dạo cùng một người bạn.",
    "Nếu chuyện đó khó nói ở chỗ đông người, bạn có thể hẹn gặp riêng thầy cô sau giờ học.",
  ],
};

export const encouragement = [
  "Bạn không cần tự giải quyết mọi chuyện một mình. Tìm người đáng tin cậy để chia sẻ cũng là một cách rất dũng cảm.",
  "Một ngày khó khăn không xóa đi những điều bạn đã cố gắng làm được.",
  "Bạn được phép nghỉ một chút và bắt đầu lại khi sẵn sàng.",
  "Bạn xứng đáng được lắng nghe, ngay cả khi chưa biết nói từ đâu.",
  "Hôm nay, một bước nhỏ cũng đáng ghi nhận. Bạn đã làm được điều gì mà mình muốn tự khen chưa?",
];
export const support = [
  "Bạn có thể tìm thầy cô, nhân viên tư vấn học đường, cha mẹ, người giám hộ hoặc người lớn mà bạn tin tưởng.",
  "Nếu chưa biết mở lời, bạn thử nói “Em đang có chuyện lo lắng. Thầy cô có thể nghe em kể riêng một chút không ạ?”",
  "Nếu người đầu tiên chưa thể giúp, hãy tìm thêm một người lớn khác mà bạn tin tưởng. Bạn có thể nhờ một người bạn đi cùng.",
];
