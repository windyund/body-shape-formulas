/**
 * Deterministic anthropometric body-shape and ratio formulas.
 *
 * References:
 * - Women's body shapes: Simmons KP, Istook CL, Devarajan P.
 *   "Female figure identification technique (FFIT) for apparel",
 *   Journal of Textile and Apparel, Technology and Management (2004).
 * - Waist-to-Hip Ratio (WHR): World Health Organization (WHO, 2008).
 * - Waist-to-Height Ratio (WHtR): Ashwell M, Gunn P, Gibson S (2012).
 */

export type Sex = 'female' | 'male';

export interface Candidate<S extends string> {
  shape: S;
  /** Proximity score from 0 to 100 (100 = exact rule match). */
  score: number;
}

export const CM_PER_INCH = 2.54;

export function cmToInches(cm: number): number {
  return cm / CM_PER_INCH;
}

export function inchesToCm(inches: number): number {
  return inches * CM_PER_INCH;
}

// ---------------------------------------------------------------------------
// Women's Body Shape (FFIT for Apparel, 2004) — all thresholds in inches
// ---------------------------------------------------------------------------

export const FFIT = {
  bustHipEqual: 1,
  bustHipDiff: 3.6,
  bustHipFar: 10,
  bustWaist: 9,
  hipWaist: 10,
  hipWaistLow: 9,
  spoonHipWaist: 7,
  spoonHipBust: 2,
  highHipWaistRatio: 1.193,
} as const;

export type FemaleShape =
  | 'hourglass'
  | 'bottom-hourglass'
  | 'top-hourglass'
  | 'spoon'
  | 'triangle'
  | 'inverted-triangle'
  | 'rectangle'
  | 'apple';

export interface WomenMeasures {
  /** Bust circumference in inches. */
  bust: number;
  /** Natural waist circumference in inches. */
  waist: number;
  /** Full hip circumference in inches. */
  hips: number;
  /** Optional high-hip circumference in inches (required to distinguish bottom-hourglass vs spoon). */
  highHip?: number;
}

export interface WomenClassification {
  shape: FemaleShape;
  candidates: Candidate<FemaleShape>[];
  needsHighHip: boolean;
}

const F = FFIT;
const pos = (n: number): number => Math.max(0, n);
const SCORE_PER_INCH = 12;
const toScore = (deficit: number): number =>
  Math.max(0, Math.round(100 - deficit * SCORE_PER_INCH));

const WOMEN_MATCH: [FemaleShape, (m: WomenMeasures) => boolean][] = [
  ['apple', ({ bust: b, waist: w, hips: h }) => w >= b && w >= h],
  [
    'hourglass',
    ({ bust: b, waist: w, hips: h }) =>
      b - h <= F.bustHipEqual &&
      h - b < F.bustHipDiff &&
      (b - w >= F.bustWaist || h - w >= F.hipWaist),
  ],
  [
    'bottom-hourglass',
    ({ bust: b, waist: w, hips: h, highHip: hh }) =>
      hh !== undefined &&
      h - b >= F.bustHipDiff &&
      h - b < F.bustHipFar &&
      h - w >= F.hipWaistLow &&
      hh / w < F.highHipWaistRatio,
  ],
  [
    'top-hourglass',
    ({ bust: b, waist: w, hips: h }) =>
      b - h > F.bustHipEqual && b - h < F.bustHipFar && b - w >= F.bustWaist,
  ],
  [
    'spoon',
    ({ bust: b, waist: w, hips: h, highHip: hh }) =>
      hh !== undefined &&
      h - b > F.spoonHipBust &&
      h - w >= F.spoonHipWaist &&
      hh / w >= F.highHipWaistRatio,
  ],
  [
    'triangle',
    ({ bust: b, waist: w, hips: h, highHip: hh }) =>
      h - b >= F.bustHipDiff &&
      (h - w < F.bustWaist || hh === undefined || h - b >= F.bustHipFar),
  ],
  [
    'inverted-triangle',
    ({ bust: b, waist: w, hips: h }) =>
      b - h >= F.bustHipDiff && (b - w < F.bustWaist || b - h >= F.bustHipFar),
  ],
  [
    'rectangle',
    ({ bust: b, waist: w, hips: h }) =>
      Math.abs(h - b) < F.bustHipDiff &&
      b - w < F.bustWaist &&
      h - w < F.hipWaist,
  ],
];

const WOMEN_DEFICIT: Record<FemaleShape, (m: WomenMeasures) => number> = {
  apple: ({ bust: b, waist: w, hips: h }) => pos(b - w) + pos(h - w),
  hourglass: ({ bust: b, waist: w, hips: h }) =>
    pos(b - h - F.bustHipEqual) +
    pos(h - b - F.bustHipDiff) +
    pos(Math.min(F.bustWaist - (b - w), F.hipWaist - (h - w))),
  'bottom-hourglass': ({ bust: b, waist: w, hips: h, highHip: hh = w }) =>
    pos(F.bustHipDiff - (h - b)) +
    pos(h - b - F.bustHipFar) +
    pos(F.hipWaistLow - (h - w)) +
    pos(hh - F.highHipWaistRatio * w),
  'top-hourglass': ({ bust: b, waist: w, hips: h }) =>
    pos(F.bustHipEqual - (b - h)) +
    pos(b - h - F.bustHipFar) +
    pos(F.bustWaist - (b - w)),
  spoon: ({ bust: b, waist: w, hips: h, highHip: hh = w }) =>
    pos(F.spoonHipBust - (h - b)) +
    pos(F.spoonHipWaist - (h - w)) +
    pos(F.highHipWaistRatio * w - hh),
  triangle: ({ bust: b, hips: h }) => pos(F.bustHipDiff - (h - b)),
  'inverted-triangle': ({ bust: b, hips: h }) => pos(F.bustHipDiff - (b - h)),
  rectangle: ({ bust: b, waist: w, hips: h }) =>
    pos(Math.abs(h - b) - F.bustHipDiff) +
    pos(b - w - F.bustWaist) +
    pos(h - w - F.hipWaist),
};

/**
 * Classify female body shape using FFIT (2004) thresholds (measurements in inches).
 * If your inputs are in centimeters, convert first with `cmToInches()`.
 */
export function classifyWomen(m: WomenMeasures): WomenClassification {
  const hasHigh = m.highHip !== undefined;
  const eligible = WOMEN_MATCH.filter(
    ([s]) => hasHigh || (s !== 'bottom-hourglass' && s !== 'spoon')
  );
  const matched = eligible.find(([, test]) => test(m))?.[0];

  const scored: Candidate<FemaleShape>[] = eligible.map(([shape]) => ({
    shape,
    score: toScore(WOMEN_DEFICIT[shape](m)),
  }));

  const candidates = scored
    .map((c) =>
      c.shape === matched
        ? { ...c, score: 100 }
        : { ...c, score: Math.min(c.score, matched ? 99 : 100) }
    )
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.shape === matched ? -1 : b.shape === matched ? 1 : 0)
    );

  const shape = matched ?? candidates[0].shape;
  const needsHighHip =
    !hasHigh && m.hips - m.bust > F.spoonHipBust && m.hips - m.waist >= F.spoonHipWaist;

  return { shape, candidates, needsHighHip };
}

// ---------------------------------------------------------------------------
// Men's Body Shape (standard menswear proportion ratios)
// ---------------------------------------------------------------------------

export type MaleShape =
  | 'trapezoid'
  | 'inverted-triangle'
  | 'rectangle'
  | 'triangle'
  | 'oval';

export const MEN_RULES = {
  invertedTriangleShoulderWaist: 1.4,
  invertedTriangleChestWaist: 1.25,
  trapezoidShoulderWaist: 1.2,
} as const;

export interface MenMeasures {
  /** Shoulder circumference around the deltoids (same unit as chest/waist/hips). */
  shoulders: number;
  chest: number;
  waist: number;
  hips: number;
}

export interface MenClassification {
  shape: MaleShape;
  candidates: Candidate<MaleShape>[];
}

const R = MEN_RULES;

const MEN_MATCH: [MaleShape, (m: MenMeasures) => boolean][] = [
  ['oval', ({ chest, waist }) => waist >= chest],
  ['triangle', ({ chest, hips }) => hips > chest],
  [
    'inverted-triangle',
    ({ shoulders: s, chest: c, waist: w }) =>
      s / w >= R.invertedTriangleShoulderWaist &&
      c / w >= R.invertedTriangleChestWaist,
  ],
  [
    'trapezoid',
    ({ shoulders: s, waist: w }) => s / w >= R.trapezoidShoulderWaist,
  ],
  ['rectangle', () => true],
];

const MEN_DEFICIT: Record<MaleShape, (m: MenMeasures) => number> = {
  oval: ({ chest, waist }) => pos(chest - waist),
  triangle: ({ chest, hips }) => pos(chest - hips),
  'inverted-triangle': ({ shoulders: s, chest: c, waist: w }) =>
    pos(R.invertedTriangleShoulderWaist * w - s) +
    pos(R.invertedTriangleChestWaist * w - c),
  trapezoid: ({ shoulders: s, waist: w }) =>
    pos(R.trapezoidShoulderWaist * w - s),
  rectangle: (m) =>
    3 -
    Math.min(
      3,
      ...(['oval', 'triangle', 'inverted-triangle', 'trapezoid'] as const).map(
        (s) => MEN_DEFICIT[s](m)
      )
    ),
};

/**
 * Classify male body shape from shoulder, chest, waist, and hip circumferences.
 * All four inputs must share the same unit (inches or cm).
 */
export function classifyMen(m: MenMeasures): MenClassification {
  const shape = MEN_MATCH.find(([, test]) => test(m))![0];
  const candidates = MEN_MATCH.map(([s]) => ({
    shape: s,
    score:
      s === shape
        ? 100
        : Math.min(99, Math.max(0, Math.round(100 - MEN_DEFICIT[s](m) * SCORE_PER_INCH))),
  })).sort(
    (a, b) =>
      b.score - a.score || (a.shape === shape ? -1 : b.shape === shape ? 1 : 0)
  );
  return { shape, candidates };
}

// ---------------------------------------------------------------------------
// Health & Proportion Ratios (WHO 2008 WHR & Ashwell 2012 WHtR)
// ---------------------------------------------------------------------------

export interface WhrResult {
  ratio: number;
  band: 'low' | 'moderate' | 'high';
  threshold: number;
}

export const WHR_THRESHOLD: Record<Sex, number> = { female: 0.85, male: 0.9 };
const WHR_MODERATE_MARGIN = 0.05;

/** Waist-to-hip ratio using WHO (2008) abdominal obesity thresholds. */
export function waistToHip(waist: number, hips: number, sex: Sex): WhrResult {
  if (waist <= 0 || hips <= 0) {
    throw new RangeError('waist and hips must be positive numbers');
  }
  const threshold = WHR_THRESHOLD[sex];
  const ratio = Math.round((waist / hips) * 1000) / 1000;
  const lower = Math.round((threshold - WHR_MODERATE_MARGIN) * 1000) / 1000;
  const band =
    ratio >= threshold ? 'high' : ratio >= lower ? 'moderate' : 'low';
  return { ratio, band, threshold };
}

export interface WhtrResult {
  ratio: number;
  band: 'slim' | 'healthy' | 'elevated' | 'high';
}

/** Waist-to-height ratio using Ashwell (2012) general adult cut-offs. */
export function waistToHeight(waist: number, height: number): WhtrResult {
  if (waist <= 0 || height <= 0) {
    throw new RangeError('waist and height must be positive numbers');
  }
  const ratio = Math.round((waist / height) * 1000) / 1000;
  const band =
    ratio < 0.4
      ? 'slim'
      : ratio < 0.5
        ? 'healthy'
        : ratio < 0.6
          ? 'elevated'
          : 'high';
  return { ratio, band };
}
