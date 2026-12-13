// Community timing model. Keep the sample pitch fixed and vary the interval.
export function stepInterval(speed: number) {
  return 1 / speed - 0.075;
}

export function tapInterval(hits: number[]) {
  if (hits.length < 2) return null;
  return (hits.at(-1)! - hits[0]) / (1000 * (hits.length - 1));
}

export function previewTimes(speed: number) {
  const interval = stepInterval(speed);
  if (!Number.isFinite(interval) || interval <= 0) return [];
  const count = Math.max(4, Math.ceil(6 / interval));
  return Array.from({ length: count }, (_, i) => i * interval);
}
