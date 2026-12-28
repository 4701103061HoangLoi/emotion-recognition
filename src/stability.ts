import type { Prediction } from "./classifier";

export function createFilter() {
  const recent: Prediction[] = [];
  return (prediction: Prediction) => {
    if (prediction.emotion === "unknown" && !prediction.faceDetected) {
      recent.length = 0;
      return prediction;
    }
    recent.push(prediction);
    if (recent.length > 4) recent.shift();
    if (prediction.emotion === "unknown") return prediction;
    const previous = recent.at(-2);
    const strongPair =
      previous?.emotion === prediction.emotion &&
      ((previous.motionAgreement && prediction.motionAgreement) ||
        ((previous.confidence ?? 0) >= 0.7 &&
          (prediction.confidence ?? 0) >= 0.7));
    if (
      strongPair ||
      recent.filter((p) => p.emotion === prediction.emotion).length >= 3
    )
      return prediction;
  };
}
