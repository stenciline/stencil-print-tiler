import test from "node:test";
import assert from "node:assert/strict";
import {
  PAPER_PRESETS,
  toMillimeters,
  mmToPixels,
  mmToPoints,
  computeStencilTiling,
  estimateMinLineWidthMm,
  buildCalibrationRulerSvg,
} from "../src/index.js";

test("unit conversions and 300 DPI pixel sizing are exact", () => {
  assert.equal(toMillimeters(12, "cm"), 120);
  assert.equal(toMillimeters(5, "in"), 127);
  assert.equal(mmToPixels(25.4, 300), 300);
  assert.equal(mmToPoints(25.4), 72);
  assert.equal(PAPER_PRESETS.a4.widthMm, 210);
});

test("single-sheet portrait design fits on 1 A4 page with zero overlap", () => {
  const plan = computeStencilTiling({
    designWidthMm: 150,
    designHeightMm: 220,
    paper: "a4",
    marginMm: 10,
    overlapMm: 8,
  });

  assert.equal(plan.orientation, "portrait");
  assert.equal(plan.totalSheets, 1);
  assert.equal(plan.cols, 1);
  assert.equal(plan.rows, 1);
  assert.equal(plan.tiles[0].label, "A1");
  assert.deepEqual(plan.tiles[0].overlapEdges, { top: 0, right: 0, bottom: 0, left: 0 });
});

test("auto orientation chooses landscape for wide forearm banner to save sheets", () => {
  const plan = computeStencilTiling({
    designWidthMm: 260,
    designHeightMm: 120,
    paper: "a4",
    orientation: "auto",
    marginMm: 10,
  });

  assert.equal(plan.orientation, "landscape");
  assert.equal(plan.totalSheets, 1);
});

test("oversized back-piece stencil splits cleanly across 2x2 A4 grid with 8 mm glue overlap", () => {
  const plan = computeStencilTiling({
    designWidthMm: 320,
    designHeightMm: 440,
    paper: "a4",
    orientation: "portrait",
    marginMm: 10,
    overlapMm: 8,
    dpi: 300,
  });

  assert.equal(plan.cols, 2);
  assert.equal(plan.rows, 2);
  assert.equal(plan.totalSheets, 4);
  assert.deepEqual(
    plan.tiles.map((t) => t.label),
    ["A1", "A2", "B1", "B2"],
  );
  // Tile A2 starts at printableW (190) - overlap (8) = 182 mm
  assert.equal(plan.tiles[1].sourceRectMm.x, 182);
  assert.equal(plan.tiles[1].sourceRectMm.width, 138);
  assert.equal(plan.tiles[1].overlapEdges.left, 8);
  assert.equal(plan.tiles[1].overlapEdges.right, 0);
  // Tile B1 starts at printableH (277) - overlap (8) = 269 mm
  assert.equal(plan.tiles[2].sourceRectMm.y, 269);
  assert.equal(plan.tiles[2].sourceRectMm.height, 171);
});

test("thermal line-width check flags sub-0.5mm thin outlines", () => {
  const thin = estimateMinLineWidthMm({ strokeWidthPx: 2, designWidthPx: 1000, targetWidthMm: 150 });
  assert.equal(thin.lineWidthMm, 0.3);
  assert.equal(thin.thermalSafe, false);

  const safe = estimateMinLineWidthMm({ strokeWidthPx: 4, designWidthPx: 1000, targetWidthMm: 150 });
  assert.equal(safe.lineWidthMm, 0.6);
  assert.equal(safe.thermalSafe, true);
});

test("50 mm physical calibration ruler outputs exact mm SVG dimensions", () => {
  const svg = buildCalibrationRulerSvg({ lengthMm: 50, tickStepMm: 5 });
  assert.ok(svg.includes('width="54mm"'));
  assert.ok(svg.includes('height="12mm"'));
  assert.ok(svg.includes("50 mm true-scale check"));
});

test("invalid inputs throw RangeError", () => {
  assert.throws(() => computeStencilTiling({ designWidthMm: -10, designHeightMm: 100 }), RangeError);
  assert.throws(() => computeStencilTiling({ designWidthMm: 100, designHeightMm: 100, paper: "unknown" }), RangeError);
  assert.throws(() => computeStencilTiling({ designWidthMm: 400, designHeightMm: 100, marginMm: 10, overlapMm: 200 }), RangeError);
});
