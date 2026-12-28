import type { Emotion } from "./content";

export type Prediction = {
  emotion: Emotion | "unknown";
  probabilities: Record<Emotion, number> | null;
  confidence: number | null;
  source: "camera" | "manual" | "demo";
  message?: string;
  faceDetected?: boolean;
  motionAgreement?: boolean;
};
export interface EmotionClassifier {
  initialize(): Promise<void>;
  predict(face: ImageData): Promise<Prediction>;
  dispose(): Promise<void>;
}
