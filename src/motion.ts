export type Motion = {
  frown: number;
  brow: number;
  lip: number;
  blink: number;
  smile: number;
};

export function measure(
  categories: { categoryName: string; score: number }[],
): Motion {
  const scores = Object.fromEntries(
    categories.map((c) => [c.categoryName, c.score]),
  );
  const pair = (name: string) =>
    ((scores[name + "Left"] ?? 0) + (scores[name + "Right"] ?? 0)) / 2;
  return {
    frown: pair("mouthFrown"),
    brow: scores.browInnerUp ?? 0,
    lip: scores.mouthShrugLower ?? 0,
    blink: pair("eyeBlink"),
    smile: pair("mouthSmile"),
  };
}

export function supportsSad({ smile, blink, frown, brow, lip }: Motion) {
  if (smile > 0.3 || blink > 0.7 || frown < 0.18) return false;
  return brow > 0.2 || (lip > 0.12 && blink > 0.12);
}
