# stencil-print-tiler

Zero-dependency (<3 KB) print geometry engine for **true-size tattoo stencils**, multi-sheet poster tiling (A4 / US Letter / US Legal / 8.5×14 thermal paper), `300 DPI` pixel sizing, minimum thermal-transfer line-width checks (`0.5 mm+`), and physical **50 mm calibration ruler** SVGs.

Built for browser-first printing tools like **[Stenciline Print & Tiler](https://stenciline.com/print)** — solve the classic browser "Fit to Page" shrink bug when preparing sleeves, back pieces, and thermal transfer sheets.

## Why?

Home printers and PDF viewers frequently shrink pages by `3%–7%` unless margins, DPI, and physical verification ticks are computed explicitly. `stencil-print-tiler` calculates:

- **Auto portrait/landscape orientation** to minimize sheet count
- **Exact multi-page overlap grids** (`A1`, `A2`, `B1`, `B2`…) in both millimetres and `300 DPI` pixels
- **Thermal stencil line-width safety** (warns when printed outlines drop below `0.5 mm`, where carbon transfer paper drops lines)
- **50 mm physical calibration ruler SVG** you can verify with a real ruler before feeding thermal paper

## Install

```bash
npm install stencil-print-tiler
```

## Quick Start

```js
import {
  toMillimeters,
  computeStencilTiling,
  estimateMinLineWidthMm,
  buildCalibrationRulerSvg,
} from "stencil-print-tiler";

// 1. Tile a 32 cm x 44 cm back-piece stencil onto A4 thermal paper
const plan = computeStencilTiling({
  designWidthMm: toMillimeters(32, "cm"),
  designHeightMm: toMillimeters(44, "cm"),
  paper: "a4",
  orientation: "auto",
  marginMm: 10,
  overlapMm: 8,
  dpi: 300,
});

console.log(`${plan.cols}x${plan.rows} = ${plan.totalSheets} sheets (${plan.orientation})`);
console.log(plan.tiles[0]); // Tile A1 sourceRectMm + sourceRectPx + overlapEdges

// 2. Check whether hairline strokes survive Spirit / thermal transfer paper
const lineCheck = estimateMinLineWidthMm({
  strokeWidthPx: 4,
  designWidthPx: 1200,
  targetWidthMm: 180,
});
console.log(lineCheck); // { lineWidthMm: 0.6, thresholdMm: 0.5, thermalSafe: true }

// 3. Embed a 50 mm physical ruler bar on every printed sheet
const rulerSvg = buildCalibrationRulerSvg({ lengthMm: 50, tickStepMm: 5 });
```

## Paper Presets

| Preset Key | Physical Size | Typical Use |
| :--- | :--- | :--- |
| `a4` / `thermal-a4` | `210 × 297 mm` | EU / UK / Global A4 & Spirit A4 thermal sheets |
| `letter` | `215.9 × 279.4 mm` | US Letter (8.5 × 11 in) standard printers |
| `legal` / `thermal-legal` | `215.9 × 355.6 mm` | Extra-long 8.5 × 14 in tattoo thermal paper |
| Custom `{ widthMm, heightMm }` | Any positive size | Custom thermal rolls or wide-format sheets |

## Live Browser Tools Powered by This Workflow

- **True-Size Stencil Printer & Multi-Sheet Tiler (Free, No Account)**: [https://stenciline.com/print](https://stenciline.com/print)
- **Browser-Local Photo-to-Stencil Line Tracer**: [https://stenciline.com/stencil](https://stenciline.com/stencil)
- **Tattoo Font & Curved Lettering Generator (21 Fonts)**: [https://stenciline.com/lettering](https://stenciline.com/lettering)
- **406 Free Printable 300 DPI Practice Tattoo Stencils**: [https://stenciline.com/tattoo-stencils/](https://stenciline.com/tattoo-stencils/)
- **Printing & Scale Verification FAQ**: [https://stenciline.com/faq](https://stenciline.com/faq)

## Guides, Demos & Community Profiles

- **Curved Tattoo Lettering & True-Millimeter Arc Math (Hashnode)**: [https://stenciline.hashnode.dev/why-curved-tattoo-lettering-distorts-on-thermal-paper-and-how-true-millimeter-arc-math-fixes-it](https://stenciline.hashnode.dev/why-curved-tattoo-lettering-distorts-on-thermal-paper-and-how-true-millimeter-arc-math-fixes-it)
- **Interactive Browser Demo (GitHub Pages)**: [https://stenciline.github.io/stencil-print-tiler/](https://stenciline.github.io/stencil-print-tiler/)
- **Printable Scaling & 50 mm Calibration Guide (Google Sites)**: [https://sites.google.com/view/stenciline-print-guide](https://sites.google.com/view/stenciline-print-guide)
- **Thermal Transfer Printing Walkthrough (Blog)**: [https://stenciline.blogspot.com/2026/12/how-to-print-oversized-tattoo-stencils.html](https://stenciline.blogspot.com/2026/12/how-to-print-oversized-tattoo-stencils.html)
- **Why Tattoo Stencils Fail on Thermal Paper (Substack)**: [https://stenciline.substack.com/p/why-tattoo-stencils-fail-on-thermal](https://stenciline.substack.com/p/why-tattoo-stencils-fail-on-thermal)
- **Quick Links Hub (Beacons)**: [https://beacons.ai/stenciline](https://beacons.ai/stenciline)
- **Product Listings & Profiles**: [Indie Hackers](https://www.indiehackers.com/product/stenciline) · [SaaSHub](https://www.saashub.com/stenciline) · [Product Hunt](https://www.producthunt.com/products/stenciline) · [AppRater](https://apprater.net/a/stenciline) · [Trustpilot](https://www.trustpilot.com/review/stenciline.com)

## License

MIT © [Stenciline](https://stenciline.com)
