import { useEffect, useRef, useState } from "react";
import { X, HeartHandshake } from "lucide-react";
import { topics } from "./content";
function Breath() {
  const [step, set] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => set((s) => s + 1), 4000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="breath" aria-live="polite">
      {step % 2 ? "Thở ra…" : "Hít vào…"}
    </div>
  );
}
export function Share({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [page, set] = useState("start");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const relax = (
    <button onClick={() => set("breath")}>
      {page === "start" ? "Mình muốn thư giãn" : "Thử thư giãn"}
    </button>
  );
  return (
    <dialog ref={ref} onClose={close} aria-labelledby="share">
      <button
        className="close"
        aria-label="Đóng"
        onClick={() => ref.current?.close()}
      >
        <X />
      </button>
      <h2 id="share">
        <HeartHandshake /> Góc chia sẻ
      </h2>
      {page === "start" ? (
        <>
          <p>
            Mình đoán có thể hôm nay bạn chưa vui lắm. Bạn có muốn chia sẻ một
            chút không?
          </p>
          <button className="primary" onClick={() => set("topics")}>
            Mình muốn chia sẻ
          </button>
          {relax}
          <button onClick={() => ref.current?.close()}>Để lúc khác nhé</button>
        </>
      ) : page === "topics" ? (
        <>
          <p>Bạn muốn chia sẻ về điều gì?</p>
          {Object.entries(topics).map(([key, value]) => (
            <button key={key} onClick={() => set(value)}>
              {key}
            </button>
          ))}
        </>
      ) : page === "breath" ? (
        <>
          <Breath />
          <button onClick={() => set("start")}>Dừng</button>
        </>
      ) : page === "urgent" ? (
        <p>
          Hãy đến nơi an toàn và báo ngay cho thầy cô hoặc người lớn bạn tin
          tưởng. Nhờ họ gọi trợ giúp khẩn cấp nếu bạn đang gặp nguy hiểm.
        </p>
      ) : (
        <>
          <p aria-live="polite">{page}</p>
          {relax}
          <button
            onClick={() =>
              set(
                "Bạn không cần phải tự giải quyết mọi chuyện một mình. Tìm người đáng tin cậy để chia sẻ cũng là một cách rất dũng cảm.",
              )
            }
          >
            Đọc lời động viên
          </button>
          <button
            onClick={() =>
              set(
                "Bạn có thể tìm thầy cô, nhân viên tư vấn học đường, cha mẹ, người giám hộ hoặc người lớn mà bạn tin tưởng.",
              )
            }
          >
            Tìm người hỗ trợ
          </button>
        </>
      )}
      {page !== "urgent" && (
        <button className="help" onClick={() => set("urgent")}>
          Mình cần giúp đỡ ngay
        </button>
      )}
    </dialog>
  );
}
