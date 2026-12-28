import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import type { Prediction } from "./classifier";
import { createFilter } from "./stability";

export function useRecognition(
  video: RefObject<HTMLVideoElement | null>,
  running: boolean,
  onResult: (result: Prediction) => void,
  report: (message: string) => void,
) {
  const engine = useRef<Worker | null>(null);
  const ready = useRef(false);
  const processing = useRef(false);
  const receive = useEffectEvent(onResult);
  useEffect(() => () => engine.current?.terminate(), []);
  useEffect(() => {
    if (!running) return;
    const filter = createFilter();
    let cancelled = false;
    let timer: number;
    let started = 0;
    let worker: Worker;
    let deadline = window.setTimeout(fail, 12000);
    function waitForFrame() {
      window.clearTimeout(deadline);
      deadline = window.setTimeout(fail, 5000);
    }
    function fail() {
      if (cancelled) return;
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(deadline);
      ready.current = false;
      processing.current = false;
      engine.current?.terminate();
      engine.current = null;
      receive({
        emotion: "unknown",
        probabilities: null,
        confidence: null,
        source: "camera",
        message:
          "Không thể chạy AI. Hãy tắt và bật lại camera hoặc chọn thủ công.",
      });
    }
    async function sample() {
      if (cancelled) return;
      const el = video.current;
      if (!el || el.readyState < 2 || processing.current) {
        timer = window.setTimeout(sample, 250);
        return;
      }
      try {
        started = performance.now();
        const frame = await createImageBitmap(el);
        if (cancelled) {
          frame.close();
          return;
        }
        processing.current = true;
        worker.postMessage(frame, [frame]);
      } catch {
        fail();
      }
    }
    try {
      if (!engine.current) {
        report("Đang tải AI…");
        engine.current = new Worker(
          new URL("./recognition.ts", import.meta.url),
          { type: "module" },
        );
      }
      worker = engine.current;
      worker.onerror = fail;
      worker.onmessage = ({
        data,
      }: MessageEvent<Prediction | "ready" | "error">) => {
        if (cancelled) return;
        if (data === "error") {
          fail();
          return;
        }
        if (data === "ready") {
          ready.current = true;
          waitForFrame();
          report("Đang tìm khuôn mặt…");
          sample();
          return;
        }
        processing.current = false;
        waitForFrame();
        const stable = filter(data);
        if (stable) receive(stable);
        else
          receive({
            emotion: "unknown",
            source: "camera",
            faceDetected: true,
            probabilities: data.probabilities,
            confidence: null,
            message: "Đã thấy khuôn mặt. AI đang phân tích…",
          });
        timer = window.setTimeout(
          sample,
          Math.max(
            0,
            (data.motionAgreement ? 150 : 200) - (performance.now() - started),
          ),
        );
      };
      if (ready.current) {
        waitForFrame();
        report("Đang tìm khuôn mặt…");
        sample();
      }
    } catch {
      fail();
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(deadline);
      if (processing.current || !ready.current) {
        engine.current?.terminate();
        engine.current = null;
        processing.current = false;
        ready.current = false;
      }
    };
  }, [running, video, report]);
}
