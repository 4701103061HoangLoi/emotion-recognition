# Mood Buddy — Codex Project Specification

## 1. Project overview

Build **Mood Buddy**, a small, presentation-ready web app for lower-secondary (THCS) students. It demonstrates practical AI by detecting one of three facial-expression classes from a webcam and responding with a friendly mascot.

The app is designed for a **30–60 second live demonstration at a school assembly**. It must be visually clear on a laptop connected to a projector, quick to start, and resilient when webcam recognition is unavailable.

### Core experience

1. A participant stands in front of the webcam.
2. The browser detects a face and runs a pretrained facial-expression model.
3. The app displays one of exactly three classes:
   - `Happy` — Vui
   - `Sad` — Buồn
   - `Neutral` — Bình thường
4. The mascot changes expression and displays a short response.
5. If the result is `Sad`, the app offers a small **Góc chia sẻ** (supportive check-in) with prewritten, age-appropriate options and gentle suggestions.
6. If the webcam/model is unavailable or uncertain, the presenter can select an expression manually. Manual selection is a fallback, not a replacement for the real AI demonstration.

The app must describe its output as a **facial-expression estimate**, not a reliable measurement of a person's true emotional state.

## 2. Product goals and non-goals

### Goals

- Demonstrate an actual pretrained AI model running in the browser.
- Recognize exactly three target classes: Happy, Sad, Neutral.
- Make the AI pipeline visible: camera → face detection → model inference → result/probabilities → mascot response.
- Keep the experience simple enough to use in 30–60 seconds.
- Provide a manual fallback for outdoor/school-assembly conditions.
- Add a supportive, non-clinical check-in when Sad is selected or predicted.
- Keep camera frames local to the browser and do not store them.

### Non-goals for this version

Do not implement:
- LLM/chatbot or external AI API.
- Backend, database, accounts, login, or cloud storage.
- Microphone, speech recognition, or text-to-speech.
- Emotion history, user profiles, or analytics.
- Mental-health diagnosis, psychological scoring, or claims that the model knows how someone feels.
- Training a new CNN from scratch.
- Persistent storage of webcam images or video.

## 3. Recommended stack

- React + TypeScript + Vite
- Tailwind CSS (or a small CSS module approach if Tailwind setup slows development)
- MediaPipe Tasks Vision for face detection / face landmarks
- ONNX Runtime Web for browser inference
- Motion for small mascot/UI transitions (optional)
- lucide-react for icons

Keep inference entirely client-side. Do not upload webcam frames to a server. Model assets should be loaded from local static files where licensing permits.

## 4. Pretrained model requirement — investigate before integrating

Do not assume that any arbitrary facial-expression model has the correct labels or output order.

Before implementation:
1. Find a pretrained model that can legally be used and redistributed for this demonstration.
2. Prefer a model with explicit `Happy`, `Sad`, and `Neutral` outputs.
3. Verify its license, input dimensions, color order, normalization, tensor names, output shape, and class-index mapping.
4. If the model has more than three classes, map only the exact Happy, Sad, and Neutral outputs. Treat all other classes as unsupported/uncertain; **never merge them into Neutral**.
5. If the model has only two target classes or its label mapping cannot be verified, do not silently use it. Find another model or clearly report the limitation.
6. Document the source URL, license, class mapping, preprocessing, and model file placement in `docs/model-card.md`.

If no suitable, verifiable pretrained model is found, implement the app with a clearly labelled demo/mock inference adapter temporarily, while keeping the model interface ready for a real ONNX model. Never present mock output as actual AI inference.

### Expected model contract

Create a model adapter with a documented interface similar to:

```ts
type Emotion = "happy" | "sad" | "neutral";

type EmotionPrediction = {
  emotion: Emotion | "unknown";
  probabilities: Record<Emotion, number> | null;
  confidence: number | null;
  source: "camera" | "manual" | "demo";
  message?: string;
};

interface EmotionClassifier {
  initialize(): Promise<void>;
  predict(faceImage: ImageData | HTMLCanvasElement): Promise<EmotionPrediction>;
  dispose(): Promise<void>;
}
```

Adjust the exact input type to suit the selected model. Keep model-specific preprocessing inside the adapter, not in UI components.

## 5. Main screen and UX

Build one responsive, single-page application. No multi-page navigation is needed.

### Layout

For projector use:
- Large app title: **MOOD BUDDY**
- Subtitle: **AI Emotion Recognition**
- Large webcam preview on the left.
- Large mascot and response bubble on the right.
- A clearly visible AI status/result area.
- Three probability bars: Happy, Sad, Neutral.
- Large controls: Start camera, Stop camera, Manual selection, Reset.
- When Sad is active, show the Góc chia sẻ panel without navigating away.

Use a friendly, clean pastel-blue visual theme with high contrast, large text, and generous spacing. Avoid clutter and tiny text. Ensure the interface remains usable at 1280×720 and on a typical laptop display.

### Main UI states

- `idle`: welcome screen; camera not started.
- `requesting-camera`: requesting browser permission.
- `detecting`: camera active and face detection running.
- `analyzing`: a face is available and model inference is running.
- `result`: stable prediction shown.
- `unknown`: no face, low confidence, unsupported output, or inference unavailable.
- `manual`: presenter/user selected a class manually.
- `error`: camera/model error with a readable explanation.

Do not force a prediction when no face is detected or confidence is too low. Show “Chưa nhận diện rõ — hãy thử lại hoặc chọn thủ công”.

### Camera controls

- Ask for camera permission only after the user clicks Start camera.
- Provide a visible camera-on indicator.
- Provide Stop camera and ensure all media tracks are stopped when leaving camera mode or unmounting.
- Handle permission denied, camera missing, camera already in use, and unsupported browser cases.
- Do not capture or persist still images.
- Do not request microphone permission.

### Prediction display

Show:
- Predicted class in Vietnamese and English.
- Confidence percentage, if the selected model provides meaningful calibrated or raw class scores. Label it “độ tin cậy của mô hình”, not certainty about the person's emotion.
- Probability bars for the three target classes, only when the mapping is verified.
- A small label such as “AI đang phân tích…” while inference is running.

Use temporal smoothing to reduce flicker. Sample at a modest rate (for example, 3–5 inferences per second initially) and tune after testing. Avoid overlapping inference calls. Require a stable result across several recent predictions before changing the main displayed state.

## 6. Emotion-to-mascot responses

Use a centralized response configuration, not scattered conditionals.

| Class | Mascot | Suggested message |
|---|---|---|
| Happy | Happy mascot | “Tuyệt vời! Hãy lan tỏa niềm vui đến mọi người nhé!” |
| Sad | Caring mascot | “Nếu có điều chưa vui, bạn có thể chia sẻ với người mình tin tưởng nhé!” |
| Neutral | Friendly mascot | “Xin chào! Chúc bạn có một ngày học tập thật tốt!” |
| Unknown | Waiting mascot | “Mình chưa nhận diện rõ. Bạn thử nhìn về phía camera nhé!” |

Allow a manual correction/confirmation control: “Kết quả này có đúng với bạn không?” with “Đúng” and “Chọn lại”. Do not pressure the participant to disclose personal information.

## 7. Góc chia sẻ — supportive check-in for Sad

This is a small scripted interaction, not a chatbot and not professional counselling.

### Entry

Open the panel when:
- A stable `Sad` prediction is reached, or
- The user manually selects Sad.

Because facial expression is not proof of actual emotion, phrase the prompt tentatively:

> “Mình đoán có thể hôm nay bạn chưa vui lắm. Bạn có muốn chia sẻ một chút không?”

Offer:
- “Mình muốn chia sẻ”
- “Mình muốn thư giãn”
- “Để lúc khác nhé”

### Topic choices

If the participant chooses to share, show optional topic buttons:
- `Học tập` — áp lực bài vở, điểm số.
- `Bạn bè` — hiểu lầm, mâu thuẫn, cảm giác bị cô lập.
- `Gia đình` — chuyện trong gia đình.
- `Không rõ lý do` — cảm thấy không vui nhưng chưa biết vì sao.
- `Chuyện khác`.

Do not require free-text entry for the assembly demo. Do not ask for names, addresses, class names, phone numbers, or identifying details.

### Short supportive responses

Use short, non-judgmental, age-appropriate scripts:

- Học tập:
  “Ai cũng có lúc gặp bài khó. Bạn có thể chia nhỏ việc cần làm và nhờ thầy cô hoặc bạn bè giải thích phần chưa hiểu.”
- Bạn bè:
  “Hiểu lầm giữa bạn bè có thể khiến mình buồn. Khi sẵn sàng, bạn có thể nói chuyện bình tĩnh hoặc nhờ thầy cô hỗ trợ.”
- Gia đình:
  “Nếu có điều khiến bạn lo lắng, hãy tìm một người lớn mà bạn tin tưởng để chia sẻ.”
- Không rõ lý do:
  “Đôi khi mình buồn mà chưa biết vì sao. Bạn không cần phải tìm ra câu trả lời ngay; hãy cho mình một chút thời gian.”
- Chuyện khác:
  “Cảm ơn bạn đã muốn chia sẻ. Bạn có thể tìm một người bạn tin tưởng để trò chuyện thêm.”

### Actions

Offer three simple actions:
1. **Thử thư giãn** — a guided breathing animation, e.g. gentle inhale/exhale prompts. Do not imply it treats a mental-health condition. Allow skip/stop.
2. **Đọc lời động viên** — show one short positive message.
3. **Tìm người hỗ trợ** — suggest talking to a trusted teacher, school counsellor, parent/guardian, or another safe adult.

Example encouragement:
> “Bạn không cần phải tự giải quyết mọi chuyện một mình. Tìm người đáng tin cậy để chia sẻ cũng là một cách rất dũng cảm.”

### Safety and boundaries

- Do not diagnose, label, or assess mental-health conditions.
- Do not claim to be a counsellor or therapist.
- Do not promise secrecy or confidentiality.
- Do not collect or save disclosures.
- Do not encourage a student to handle serious danger alone.
- If the participant indicates immediate danger, abuse, or thoughts of self-harm, stop the playful flow and display a calm safety message encouraging them to contact a trusted adult immediately and seek appropriate urgent help. For a school demonstration, direct them to a teacher or school safeguarding contact. Do not attempt automated risk diagnosis.
- Make the share panel optional and easy to close.

## 8. Manual fallback

Manual selection must always be available from the main screen.

Show three large buttons:
- 😊 Vui
- 😢 Buồn
- 😐 Bình thường

On selection:
- Set `source: "manual"`.
- Update mascot and response.
- Open Góc chia sẻ if Sad is selected.
- Clearly label the result “Bạn đã chọn” rather than “AI nhận diện”.
- Provide a button to return to webcam mode.

If the model is not loaded, camera permission is denied, no face is detected, or confidence is low, explain that manual mode is available. Do not fake AI results.

## 9. Privacy and performance

- Process webcam frames locally in the browser.
- Never send frames to an API or external service.
- Do not store images, video, or emotional history.
- Do not use localStorage or analytics to retain personal emotion data.
- Show a brief notice before camera use: “Hình ảnh được xử lý ngay trên thiết bị và không được lưu lại.”
- Stop webcam tracks when camera is stopped.
- Load model once and reuse the session.
- Keep inference rate modest and avoid blocking the UI.
- Handle WebGL/WASM fallback if supported by the chosen ONNX Runtime Web configuration.
- Test with the actual school laptop, webcam, lighting, and projector.

## 10. Suggested project structure

```text
mood-buddy/
├── public/
│   ├── models/
│   │   └── emotion-model.onnx
│   └── mascot/
│       ├── happy.svg
│       ├── sad.svg
│       ├── neutral.svg
│       └── waiting.svg
├── src/
│   ├── components/
│   │   ├── CameraPanel.tsx
│   │   ├── EmotionResult.tsx
│   │   ├── ProbabilityBars.tsx
│   │   ├── MascotPanel.tsx
│   │   ├── ManualEmotionPicker.tsx
│   │   ├── SharePanel.tsx
│   │   ├── BreathingActivity.tsx
│   │   └── PrivacyNotice.tsx
│   ├── features/
│   │   ├── camera/
│   │   │   └── cameraService.ts
│   │   ├── face/
│   │   │   └── faceDetector.ts
│   │   ├── emotion/
│   │   │   ├── classifier.types.ts
│   │   │   ├── onnxClassifier.ts
│   │   │   ├── preprocessing.ts
│   │   │   ├── predictionSmoother.ts
│   │   │   └── responseRules.ts
│   │   └── sharing/
│   │       └── supportContent.ts
│   ├── hooks/
│   │   ├── useCamera.ts
│   │   └── useEmotionRecognition.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── docs/
│   ├── model-card.md
│   ├── demo-script.md
│   └── testing-checklist.md
├── package.json
├── README.md
└── .gitignore
```

Adjust the structure if a simpler implementation is clearer. Avoid unnecessary abstractions.

## 11. Implementation phases and acceptance criteria

### Phase 1 — UI prototype
- Create the Vite React TypeScript project.
- Build the single-screen layout.
- Add mascot states and scripted responses.
- Implement manual selection and Sad share panel with local scripted content.

Acceptance:
- The app is usable without a webcam or model.
- All three manual selections work.
- Sad opens the share panel.
- The app looks clear at 1280×720.

### Phase 2 — Model selection and integration
- Verify the pretrained model source, license, labels, input/output contract.
- Implement model adapter and preprocessing.
- Add MediaPipe face detection.
- Integrate ONNX Runtime Web.

Acceptance:
- Model loads successfully.
- Inference returns the correct three target labels according to verified mapping.
- Unsupported classes/low confidence produce Unknown, not Neutral.
- Model source and license are documented.

### Phase 3 — Webcam experience
- Add permission flow and camera controls.
- Connect face detection to inference.
- Add smoothing and no-face/low-confidence states.
- Display probability bars.

Acceptance:
- Webcam can start and stop reliably.
- The UI does not freeze during inference.
- Camera tracks stop when camera mode ends.
- No image/video is uploaded or saved.

### Phase 4 — Demo hardening
- Test under bright, dim, and backlit conditions.
- Test different faces and distances.
- Test no-camera and denied-permission cases.
- Test offline after model assets have been loaded locally.
- Tune fonts, contrast, and buttons for projector use.
- Rehearse a 30–60 second demo.

Acceptance:
- Presenter can complete the flow quickly.
- Manual fallback works immediately.
- No misleading mock inference is presented as real AI.
- README explains setup, model provenance, privacy, and limitations.

## 12. Demo script (30–60 seconds)

1. “Đây là Mood Buddy, ứng dụng sử dụng AI để nhận diện biểu cảm khuôn mặt.”
2. Participant stands in front of the camera.
3. “AI đang phân tích hình ảnh và dự đoán một trong ba biểu cảm.”
4. Show the predicted class and probability bars.
5. If Sad: open Góc chia sẻ and show topic choices plus one supportive suggestion.
6. If another class: show the mascot's matching response.
7. Close with: “AI có thể nhận diện một số dấu hiệu trên khuôn mặt, nhưng không thể biết chắc cảm xúc thật của chúng ta. Hãy lắng nghe và quan tâm đến nhau.”

Keep the full live path short. If webcam recognition fails, switch to manual selection and explicitly identify it as manual mode.

## 13. Developer instructions for Codex

- Implement incrementally; run the app and type-check after each phase.
- Do not invent model files, model URLs, class mappings, or licenses.
- If model provenance cannot be verified, stop the real-inference integration and document what is missing; keep the adapter interface and manual fallback functional.
- Keep all user-facing copy in Vietnamese, with short English class labels where useful.
- Use accessible labels, keyboard focus states, and large touch-friendly controls.
- Do not add dependencies unless they are needed.
- Do not add a backend or external API.
- Keep code readable and straightforward for a small school demonstration project.
