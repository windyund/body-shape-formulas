import assert from 'node:assert/strict';
import test from 'node:test';

import {
  PHI,
  bilateralSymmetryIndex,
  classifyMen,
  classifyWomen,
  cmToInches,
  facialThirds,
  facialWidthToHeightRatio,
  goldenRatioProximity,
  gonialAngleDegrees,
  waistToHeight,
  waistToHip,
} from '../src/index.ts';

test('classifyWomen: FFIT hourglass, pear (triangle), rectangle, apple, and spoon', () => {
  assert.equal(classifyWomen({ bust: 36, waist: 26, hips: 36 }).shape, 'hourglass');
  assert.equal(classifyWomen({ bust: 33, waist: 27, hips: 39 }).shape, 'triangle');
  assert.equal(classifyWomen({ bust: 34, waist: 29, hips: 35 }).shape, 'rectangle');
  assert.equal(classifyWomen({ bust: 36, waist: 38, hips: 37 }).shape, 'apple');
  assert.equal(
    classifyWomen({ bust: 34, waist: 27, hips: 38, highHip: 34 }).shape,
    'spoon'
  );
  assert.equal(
    classifyWomen({ bust: 34, waist: 27, hips: 38, highHip: 31 }).shape,
    'bottom-hourglass'
  );
});

test('classifyMen: trapezoid, inverted-triangle, rectangle, triangle, oval', () => {
  assert.equal(
    classifyMen({ shoulders: 46, chest: 42, waist: 32, hips: 38 }).shape,
    'inverted-triangle'
  );
  assert.equal(
    classifyMen({ shoulders: 43, chest: 40, waist: 34, hips: 38 }).shape,
    'trapezoid'
  );
  assert.equal(
    classifyMen({ shoulders: 40, chest: 38, waist: 35, hips: 37 }).shape,
    'rectangle'
  );
  assert.equal(
    classifyMen({ shoulders: 39, chest: 37, waist: 35, hips: 40 }).shape,
    'triangle'
  );
  assert.equal(
    classifyMen({ shoulders: 42, chest: 38, waist: 40, hips: 39 }).shape,
    'oval'
  );
});

test('WHO waist-to-hip and Ashwell waist-to-height ratios', () => {
  const fLow = waistToHip(70, 96, 'female');
  assert.equal(fLow.band, 'low');
  assert.equal(fLow.ratio, 0.729);

  const mHigh = waistToHip(95, 100, 'male');
  assert.equal(mHigh.band, 'high');

  assert.equal(waistToHeight(cmToInches(76), cmToInches(170)).band, 'healthy');
  assert.equal(waistToHeight(95, 170).band, 'elevated');
});

test('face geometry formulas: golden ratio, facial thirds, fWHR, gonial angle, symmetry', () => {
  assert.equal(goldenRatioProximity(PHI), 100);
  assert.ok(goldenRatioProximity(1.5) > 90);

  const thirds = facialThirds(60, 60, 60);
  assert.equal(thirds.upperPct, 33.3);
  assert.equal(thirds.maxDeviationPct, 0);

  assert.equal(facialWidthToHeightRatio(140, 72), 1.944);

  // Right angle = 90°, obtuse jaw angle > 110°
  assert.equal(gonialAngleDegrees({ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }), 90);
  const jawAngle = gonialAngleDegrees({ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 16 });
  assert.ok(jawAngle > 120 && jawAngle < 125);

  assert.equal(bilateralSymmetryIndex([50, 40, 30], [50, 40, 30]), 100);
  assert.equal(bilateralSymmetryIndex([50, 40], [45, 40]), 95);
});
