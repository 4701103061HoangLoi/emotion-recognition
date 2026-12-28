import { useRecognition } from "./useRecognition";
import type { Prediction } from "./classifier";
import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Bot,
  RotateCcw,
  ScanFace,
  Video,
  ShieldCheck,
  Hand,
  Square,
  Activity,
} from "lucide-react";
import { Buddy } from "./Buddy";
import { Share } from "./Share";
import { moods, type Emotion } from "./content";
import "@fontsource-variable/nunito";
import "./style.css";

function App() {
  const [result, select] = useState<Prediction>();
  const mood = result?.emotion === "unknown" ? undefined : result?.emotion;
  const [share, show] = useState(false);
  const [camera, set] = useState("off");
  const video = useRef<HTMLVideoElement>(null);
  const request = useRef(0);
  const [status, report] = useState("");
  const [confirmed, confirm] = useState(false);
  const previous = useRef<Prediction["emotion"] | undefined>(undefined);
  useRecognition(
    video,
    camera === "on" && !share && !confirmed,
    (prediction) => {
      if (prediction.emotion === "sad" && previous.current !== "sad")
        show(true);
      if (prediction.emotion !== "unknown" || !prediction.faceDetected)
        previous.current = prediction.emotion;
      select(prediction);
      report(prediction.message || "");
    },
    report,
  );
  function stop() {
    previous.current = undefined;
    confirm(false);
    select(undefined);
    report("");
    show(false);
    request.current++;
    const el = video.current;
    if (el) {
      (el.srcObject as MediaStream | null)
        ?.getTracks()
        .forEach((t) => t.stop());
      el.srcObject = null;
    }
    set("off");
  }
  useEffect(() => {
    const el = video.current;
    window.addEventListener("pagehide", stop);
    return () => {
      request.current++;
      (el?.srcObject as MediaStream | null)
        ?.getTracks()
        .forEach((t) => t.stop());
      window.removeEventListener("pagehide", stop);
    };
  }, []);
  function choose(emotion?: Emotion) {
    stop();
    select(
      emotion
        ? { emotion, source: "manual", confidence: null, probabilities: null }
        : undefined,
    );
    show(emotion === "sad");
  }
  async function start() {
    choose();
    if (!navigator.mediaDevices?.getUserMedia)
      return set("Camera cần trình duyệt hỗ trợ và HTTPS hoặc localhost.");
    const id = request.current;
    set("pending");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      if (id !== request.current || !video.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      video.current.srcObject = stream;
      stream.getVideoTracks()[0].onended = () => {
        if (id === request.current) {
          stop();
          set("Camera đã ngắt kết nối.");
        }
      };
      set("on");
    } catch (e) {
      if (id !== request.current) return;
      stop();
      const name = (e as Error).name;
      set(
        name === "NotAllowedError"
          ? "Chưa được cấp quyền camera."
          : name === "NotFoundError"
            ? "Không tìm thấy camera."
            : "Camera đang bận hoặc không thể mở.",
      );
    }
  }
  const live = camera === "on",
    pending = camera === "pending";
  return (
    <>
      <header>
        <div>
          <span className="logo">
            <Bot size={36} />
          </span>
          <div>
            <h1>
              MOOD <b>BUDDY</b>
            </h1>
            AI Emotion Recognition
          </div>
          <button onClick={() => choose()}>
            <RotateCcw />
            Đặt lại
          </button>
        </div>
      </header>
      <main>
        <div className="grid">
          <section className={live ? "camera active" : "camera"}>
            <h2>
              <Video />
              Camera{" "}
              <small className={live ? "live" : ""}>
                {live ? "Đang bật" : pending ? "Đang chờ" : "Đã tắt"}
              </small>
            </h2>
            <div className="preview">
              <video
                ref={video}
                autoPlay
                muted
                playsInline
                hidden={!live}
                aria-label="Hình ảnh camera"
              />
              {!live && (
                <>
                  <ScanFace size={82} strokeWidth={1.4} />
                  <strong>
                    {pending
                      ? "Đang xin quyền camera…"
                      : camera === "off"
                        ? "Camera chưa bật"
                        : camera}
                  </strong>
                </>
              )}
              <button
                className="primary"
                onClick={live || pending ? stop : start}
              >
                {live || pending ? (
                  <>
                    <Square />
                    {pending ? "Hủy" : "Tắt camera"}
                  </>
                ) : (
                  <>
                    <Video />
                    {mood ? "Quay lại camera" : "Bật camera"}
                  </>
                )}
              </button>
            </div>
            {live && (
              <div className="scores" aria-label="Độ tin cậy của mô hình">
                {(Object.keys(moods) as Emotion[]).map((key) => {
                  const score = result?.probabilities?.[key];
                  return (
                    <label key={key}>
                      {moods[key][0]}{" "}
                      <b>
                        {score == null ? "—" : Math.round(score * 100) + "%"}
                      </b>
                      <meter
                        aria-label={moods[key][0]}
                        min={0}
                        max={1}
                        value={score ?? 0}
                        aria-valuetext={
                          score == null ? "Chưa có kết quả" : undefined
                        }
                      />
                    </label>
                  );
                })}
              </div>
            )}
            <div className="privacy">
              <ShieldCheck />
              Hình ảnh được xử lý ngay trên thiết bị và không được lưu lại.
            </div>
          </section>
          <section className="sky" aria-live="polite">
            <div className="bubble">
              {mood ? (
                moods[mood][2]
              ) : live ? (
                result?.message || status || "Hãy nhìn vào camera nhé!"
              ) : (
                <>
                  <b>Xin chào! Mình là Buddy!</b>Bạn đang cảm thấy thế nào?
                </>
              )}
            </div>
            <Buddy mood={mood || "waiting"} />
            {live && mood ? (
              <div className="confirm">
                <strong>
                  AI ước tính · {moods[mood][0]} ({moods[mood][1]})
                </strong>
                {!confirmed && <div>Kết quả này có đúng với bạn không?</div>}
                <div>
                  <button onClick={() => confirm(!confirmed)}>
                    {confirmed ? "Tiếp tục" : "Đúng"}
                  </button>
                  <button
                    onClick={() => {
                      choose();
                      document
                        .querySelector<HTMLButtonElement>(".manual button")
                        ?.focus();
                    }}
                  >
                    Chọn lại
                  </button>
                  {mood === "sad" && (
                    <button onClick={() => show(true)}>Góc chia sẻ</button>
                  )}
                </div>
              </div>
            ) : (
              mood && (
                <button
                  className="chosen"
                  onClick={() => (mood === "sad" ? show(true) : choose())}
                >
                  Bạn đã chọn {moods[mood][0]} · {moods[mood][1]} —{" "}
                  {mood === "sad" ? "Góc chia sẻ" : "Chọn lại"}
                </button>
              )
            )}
          </section>
        </div>
        <section className="manual">
          <h2>
            <Hand />
            Chọn thủ công
          </h2>
          {(Object.keys(moods) as Emotion[]).map((key) => (
            <button
              key={key}
              className={key}
              aria-pressed={!live && key === mood}
              onClick={() => choose(key)}
            >
              <svg
                width="44"
                height="44"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="21"
                  fill="#ffda54"
                  stroke="#f4ad22"
                  strokeWidth="2"
                />
                <path
                  d="M9 19Q12 9 23 8"
                  stroke="#fff198"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
                <g
                  stroke="#633b20"
                  fill="none"
                  strokeWidth="3"
                  strokeLinecap="round"
                >
                  <path
                    d={
                      key === "happy"
                        ? "M12 22q4-8 8 0M28 22q4-8 8 0"
                        : "M16 19v4M32 19v4"
                    }
                  />
                  <path
                    d={
                      key === "happy"
                        ? "M15 29q9 12 18 0"
                        : key === "sad"
                          ? "M18 34q6-8 12 0"
                          : "M18 31h12"
                    }
                  />
                </g>
                {key === "sad" && (
                  <path d="M36 24q-9 13 0 13t0-13" fill="#37acff" />
                )}
              </svg>
              {moods[key][0]}
            </button>
          ))}
        </section>
        <footer>
          <Activity />
          <span role="status">
            {confirmed
              ? "Đã xác nhận · AI đang tạm dừng."
              : (live && !mood
                  ? "Bạn có thể chọn biểu cảm thủ công bất cứ lúc nào."
                  : status) ||
                (result?.confidence
                  ? "Độ tin cậy của mô hình " +
                    Math.round(result.confidence * 100) +
                    "% · "
                  : "") +
                  (live
                    ? "AI chỉ ước tính biểu cảm, không thể biết chắc cảm xúc thật."
                    : "Bật camera để phân tích hoặc chọn biểu cảm thủ công.")}
          </span>
        </footer>
      </main>
      {share && <Share close={() => show(false)} />}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
