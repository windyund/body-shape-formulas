# body-shape-formulas

Zero-dependency TypeScript / ESM library implementing deterministic **anthropometric body-shape classification** and **facial proportion geometry** — designed for client-side, privacy-first web apps (no photo uploads, no opaque ML black boxes, no attractiveness scores).

Used in production by [**BodyType Report**](https://bodytype.co) for its browser-local calculators.

---

## Live Interactive Demos (100% On-Device)

Want to test these formulas interactively in your browser without uploading any photos?

| Formula Module | Live Tool |
| --- | --- |
| Women's FFIT (2004) & Men's Body Shapes | [Body Shape Calculator](https://bodytype.co/body-shape-calculator) |
| WHO (2008) Waist-to-Hip & Waist-to-Height | [Waist-to-Hip Ratio Calculator](https://bodytype.co/waist-to-hip-ratio-calculator) |
| MediaPipe 478-Point Face Proportions | [Face Shape Calculator](https://bodytype.co/face-shape-calculator) |
| Golden Ratio ($\varphi = 1.618$) Proximity | [Golden Ratio Face Calculator](https://bodytype.co/golden-ratio-face-calculator) |
| Mandibular Gonial Angle (Law of Cosines) | [Gonial Angle Calculator](https://bodytype.co/gonial-angle-calculator) |
| Bilateral Landmark Symmetry Index | [Face Symmetry Test](https://bodytype.co/face-symmetry-test) |

---

## Quick Start

```ts
import {
  classifyWomen,
  classifyMen,
  cmToInches,
  waistToHip,
  waistToHeight,
  goldenRatioProximity,
  facialThirds,
  gonialAngleDegrees,
  bilateralSymmetryIndex,
} from 'body-shape-formulas';

// 1. Women's body shape (FFIT for Apparel, 2004 — inputs in inches)
const women = classifyWomen({
  bust: cmToInches(91),
  waist: cmToInches(66),
  hips: cmToInches(92),
});
// -> { shape: 'hourglass', candidates: [...], needsHighHip: false }

// 2. Men's body shape (consistent unit: inches or cm)
const men = classifyMen({ shoulders: 46, chest: 42, waist: 32, hips: 38 });
// -> { shape: 'inverted-triangle', candidates: [...] }

// 3. Health ratios (WHO 2008 WHR + Ashwell 2012 WHtR)
const whr = waistToHip(70, 96, 'female'); // -> { ratio: 0.729, band: 'low', threshold: 0.85 }
const whtr = waistToHeight(76, 170);      // -> { ratio: 0.447, band: 'healthy' }

// 4. Facial proportion geometry (works with MediaPipe 478 landmarks)
const phiMatch = goldenRatioProximity(1.58); // -> 97.6 (%)
const thirds = facialThirds(62, 60, 61);     // -> { upperPct: 33.9, middlePct: 32.8, lowerPct: 33.3, maxDeviationPct: 0.6 }
const jawDeg = gonialAngleDegrees({ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 16 }); // -> 121.0°
const sym = bilateralSymmetryIndex([50, 42, 31], [49, 42, 30]); // -> 98.3 (%)
```

---

## Academic & Clinical References

- **Women's Body Shapes (`classifyWomen`)**: Simmons KP, Istook CL, Devarajan P. *"Female figure identification technique (FFIT) for apparel"*, Journal of Textile and Apparel, Technology and Management, 2004.
- **Waist-to-Hip Ratio (`waistToHip`)**: World Health Organization (WHO), *"Waist Circumference and Waist–Hip Ratio: Report of a WHO Expert Consultation"*, 2008 (`0.85` female / `0.90` male cut-offs).
- **Waist-to-Height Ratio (`waistToHeight`)**: Ashwell M, Gunn P, Gibson S, *"Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors"*, Obesity Reviews, 2012.

---

## Development

Requires Node.js 22.6+ (uses built-in test runner with TypeScript type stripping — zero dev dependencies required to run tests):

```bash
npm test
```

## License

MIT © [BodyType Report](https://bodytype.co)
