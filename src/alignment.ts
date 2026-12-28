// OpenCV's 112px template, using the midpoint of the two mouth corners.
const target = [
  [38.2946, 51.6963],
  [73.5318, 51.5014],
  [56.0252, 71.7366],
  [56.1396, 92.2848],
];

export function alignment(
  points: { x: number; y: number }[],
  width: number,
  height: number,
) {
  if (points.length < 4) return;
  const src = points.slice(0, 4).map((p) => [p.x * width, p.y * height]);
  const mean = (pts: number[][], axis: number) =>
    pts.reduce((sum, p) => sum + p[axis], 0) / pts.length;
  const x = mean(src, 0),
    y = mean(src, 1),
    u = mean(target, 0),
    v = mean(target, 1);
  // Least-squares rotation and uniform scale, without reflection.
  let dot = 0,
    cross = 0,
    norm = 0;
  for (let i = 0; i < src.length; i++) {
    const dx = src[i][0] - x,
      dy = src[i][1] - y;
    const du = target[i][0] - u,
      dv = target[i][1] - v;
    dot += dx * du + dy * dv;
    cross += dx * dv - dy * du;
    norm += dx * dx + dy * dy;
  }
  if (!Number.isFinite(norm) || norm < 1) return;
  const a = dot / norm,
    b = cross / norm;
  return [a, b, -b, a, u - a * x + b * y, v - b * x - a * y] as const;
}

// Clip small detector overshoots while rejecting a substantially cropped face.
export function faceRegion(
  box: { originX: number; originY: number; width: number; height: number },
  width: number,
  height: number,
) {
  const { originX, originY, width: w, height: h } = box;
  const x = Math.max(0, originX),
    y = Math.max(0, originY);
  const visibleWidth = Math.min(width, originX + w) - x;
  const visibleHeight = Math.min(height, originY + h) - y;
  if (!(
    w > 0 &&
    h > 0 &&
    visibleWidth >= 0.95 * w &&
    visibleHeight >= 0.95 * h
  ))
    return;
  return [x, y, visibleWidth, visibleHeight] as const;
}
