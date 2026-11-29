/**
 * Pure geometric formulas for facial proportions and landmark measurements.
 * Compatible with MediaPipe Face Landmarker (478 points) or manual 2D landmarks.
 *
 * Note: All functions return objective geometric ratios — never beauty or attractiveness scores.
 */

export interface Point2D {
  x: number;
  y: number;
}

/** Mathematical golden ratio (φ). */
export const PHI = (1 + Math.sqrt(5)) / 2;

export function distance2D(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Percentage closeness of an observed ratio to a target ratio (default: φ = 1.618).
 * Returns a value in [0, 100] rounded to 1 decimal place.
 */
export function goldenRatioProximity(actual: number, target = PHI): number {
  if (actual <= 0 || target <= 0) {
    throw new RangeError('actual and target ratios must be positive');
  }
  const error = Math.abs(actual - target) / target;
  return Math.max(0, Math.round((1 - error) * 1000) / 10);
}

export interface FacialThirdsResult {
  upperPct: number;
  middlePct: number;
  lowerPct: number;
  /** Maximum percentage-point deviation from the classical 33.3% equal split. */
  maxDeviationPct: number;
}

/**
 * Classical neoclassical facial thirds (hairline→glabella, glabella→subnasale, subnasale→menton).
 */
export function facialThirds(
  upper: number,
  middle: number,
  lower: number
): FacialThirdsResult {
  if (upper <= 0 || middle <= 0 || lower <= 0) {
    throw new RangeError('all three facial third lengths must be positive');
  }
  const total = upper + middle + lower;
  const upperPct = Math.round((upper / total) * 1000) / 10;
  const middlePct = Math.round((middle / total) * 1000) / 10;
  const lowerPct = Math.round((lower / total) * 1000) / 10;
  const ideal = 100 / 3;
  const maxDeviationPct =
    Math.round(
      Math.max(
        Math.abs(upperPct - ideal),
        Math.abs(middlePct - ideal),
        Math.abs(lowerPct - ideal)
      ) * 10
    ) / 10;
  return { upperPct, middlePct, lowerPct, maxDeviationPct };
}

/**
 * Facial Width-to-Height Ratio (fWHR): bizygomatic width divided by upper face height
 * (glabella / brow ridge to upper lip).
 */
export function facialWidthToHeightRatio(
  bizygomaticWidth: number,
  upperFaceHeight: number
): number {
  if (bizygomaticWidth <= 0 || upperFaceHeight <= 0) {
    throw new RangeError('width and height must be positive');
  }
  return Math.round((bizygomaticWidth / upperFaceHeight) * 1000) / 1000;
}

/**
 * Gonial (jaw) angle in degrees at the gonion vertex between the mandibular ramus
 * and the mandibular body (menton).
 */
export function gonialAngleDegrees(
  ramusTop: Point2D,
  gonion: Point2D,
  menton: Point2D
): number {
  const v1x = ramusTop.x - gonion.x;
  const v1y = ramusTop.y - gonion.y;
  const v2x = menton.x - gonion.x;
  const v2y = menton.y - gonion.y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 === 0 || mag2 === 0) {
    throw new RangeError('landmark points must be distinct');
  }
  const cos = Math.min(1, Math.max(-1, (v1x * v2x + v1y * v2y) / (mag1 * mag2)));
  return Math.round(((Math.acos(cos) * 180) / Math.PI) * 10) / 10;
}

/**
 * Bilateral symmetry index from paired left/right midline distances.
 * Returns a normalized score in [0, 100] (100 = identical left and right distances).
 */
export function bilateralSymmetryIndex(
  leftDistances: readonly number[],
  rightDistances: readonly number[]
): number {
  if (leftDistances.length === 0 || leftDistances.length !== rightDistances.length) {
    throw new RangeError('leftDistances and rightDistances must be non-empty and equal length');
  }
  let sumSim = 0;
  for (let i = 0; i < leftDistances.length; i++) {
    const l = Math.abs(leftDistances[i]);
    const r = Math.abs(rightDistances[i]);
    const denom = Math.max(l, r);
    sumSim += denom === 0 ? 1 : 1 - Math.abs(l - r) / denom;
  }
  return Math.round((sumSim / leftDistances.length) * 1000) / 10;
}
