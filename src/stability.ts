import type { Prediction } from "./classifier";

export function createFilter() {
  let candidate: Prediction["emotion"] | undefined;
  let count = 0;
  return (prediction: Prediction) => {
    count = prediction.emotion === candidate ? count + 1 : 1;
    candidate = prediction.emotion;
    if (candidate === "unknown" || count >= 3) return prediction;
  };
}
