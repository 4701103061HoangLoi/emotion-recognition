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
  "Học tập":
    "Ai cũng có lúc gặp bài khó. Bạn có thể chia nhỏ việc cần làm và nhờ thầy cô hoặc bạn bè giải thích phần chưa hiểu.",
  "Bạn bè":
    "Hiểu lầm giữa bạn bè có thể khiến mình buồn. Khi sẵn sàng, bạn có thể nói chuyện bình tĩnh hoặc nhờ thầy cô hỗ trợ.",
  "Gia đình":
    "Nếu có điều khiến bạn lo lắng, hãy tìm một người lớn mà bạn tin tưởng để chia sẻ.",
  "Không rõ lý do":
    "Đôi khi mình buồn mà chưa biết vì sao. Bạn không cần phải tìm ra câu trả lời ngay. Hãy cho mình một chút thời gian.",
  "Chuyện khác":
    "Cảm ơn bạn đã muốn chia sẻ. Bạn có thể tìm một người bạn tin tưởng để trò chuyện thêm.",
};
