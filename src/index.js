const MM_PER_INCH = 25.4;
const PT_PER_INCH = 72;

export const PAPER_PRESETS = Object.freeze({
  a4: Object.freeze({ name: "A4", widthMm: 210, heightMm: 297 }),
  letter: Object.freeze({ name: "US Letter", widthMm: 215.9, heightMm: 279.4 }),
  legal: Object.freeze({ name: "US Legal", widthMm: 215.9, heightMm: 355.6 }),
  "thermal-a4": Object.freeze({ name: "Thermal A4 (8.27x11.69 in)", widthMm: 210, heightMm: 297 }),
  "thermal-legal": Object.freeze({ name: "Thermal Extra Long (8.5x14 in)", widthMm: 215.9, heightMm: 355.6 }),
});

function round2(n) {
  return Math.round(n * 100) / 100;
}

function assertPositive(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number`);
  }
}

export function toMillimeters(value, unit = "mm") {
  assertPositive(value, "value");
  switch (unit) {
    case "mm":
      return value;
    case "cm":
      return value * 10;
    case "in":
    case "inch":
    case "inches":
      return value * MM_PER_INCH;
    default:
      throw new RangeError(`Unsupported unit: ${unit}`);
  }
}

export function mmToPixels(mm, dpi = 300) {
  assertPositive(mm, "mm");
  assertPositive(dpi, "dpi");
  return Math.round((mm / MM_PER_INCH) * dpi);
}

export function mmToPoints(mm) {
  assertPositive(mm, "mm");
  return round2((mm / MM_PER_INCH) * PT_PER_INCH);
}

function resolvePaper(paper) {
  if (typeof paper === "string") {
    const preset = PAPER_PRESETS[paper.toLowerCase()];
    if (!preset) {
      throw new RangeError(`Unknown paper preset: ${paper}`);
    }
    return { widthMm: preset.widthMm, heightMm: preset.heightMm, name: preset.name };
  }
  if (paper && typeof paper === "object") {
    assertPositive(paper.widthMm, "paper.widthMm");
    assertPositive(paper.heightMm, "paper.heightMm");
    return {
      widthMm: paper.widthMm,
      heightMm: paper.heightMm,
      name: paper.name || "Custom",
    };
  }
  throw new TypeError("paper must be a preset name or { widthMm, heightMm }");
}

function tileAxisCount(designMm, printableMm, overlapMm) {
  if (designMm <= printableMm) return 1;
  const stepMm = printableMm - overlapMm;
  if (stepMm <= 0) {
    throw new RangeError("overlapMm must be smaller than the printable area");
  }
  return 1 + Math.ceil((designMm - printableMm) / stepMm);
}

function layoutForOrientation(designWidthMm, designHeightMm, basePaper, orientation, marginMm, overlapMm, dpi) {
  const sheetW = orientation === "landscape" ? Math.max(basePaper.widthMm, basePaper.heightMm) : Math.min(basePaper.widthMm, basePaper.heightMm);
  const sheetH = orientation === "landscape" ? Math.min(basePaper.widthMm, basePaper.heightMm) : Math.max(basePaper.widthMm, basePaper.heightMm);
  const printableW = sheetW - marginMm * 2;
  const printableH = sheetH - marginMm * 2;
  if (printableW <= 0 || printableH <= 0) {
    throw new RangeError("marginMm is too large for the selected paper size");
  }

  const cols = tileAxisCount(designWidthMm, printableW, overlapMm);
  const rows = tileAxisCount(designHeightMm, printableH, overlapMm);
  const stepX = printableW - overlapMm;
  const stepY = printableH - overlapMm;

  const tiles = [];
  let index = 0;
  for (let row = 0; row < rows; row++) {
    const srcY = row === 0 ? 0 : row * stepY;
    const tileH = Math.min(printableH, Math.max(0, designHeightMm - srcY));
    for (let col = 0; col < cols; col++) {
      const srcX = col === 0 ? 0 : col * stepX;
      const tileW = Math.min(printableW, Math.max(0, designWidthMm - srcX));
      const rowLetter = String.fromCharCode(65 + (row % 26)) + (row >= 26 ? String(Math.floor(row / 26)) : "");
      tiles.push({
        index,
        row,
        col,
        label: `${rowLetter}${col + 1}`,
        sourceRectMm: {
          x: round2(srcX),
          y: round2(srcY),
          width: round2(tileW),
          height: round2(tileH),
        },
        sourceRectPx: {
          x: srcX === 0 ? 0 : mmToPixels(srcX, dpi),
          y: srcY === 0 ? 0 : mmToPixels(srcY, dpi),
          width: tileW === 0 ? 0 : mmToPixels(tileW, dpi),
          height: tileH === 0 ? 0 : mmToPixels(tileH, dpi),
        },
        sheetOffsetMm: {
          x: round2(marginMm),
          y: round2(marginMm),
        },
        overlapEdges: {
          top: row > 0 ? round2(overlapMm) : 0,
          right: col < cols - 1 ? round2(overlapMm) : 0,
          bottom: row < rows - 1 ? round2(overlapMm) : 0,
          left: col > 0 ? round2(overlapMm) : 0,
        },
      });
      index += 1;
    }
  }

  const totalSheets = rows * cols;
  const utilization = round2((designWidthMm * designHeightMm) / (totalSheets * printableW * printableH));

  return {
    paperName: basePaper.name,
    orientation,
    dpi,
    paperMm: { width: round2(sheetW), height: round2(sheetH) },
    printableMm: { width: round2(printableW), height: round2(printableH) },
    designMm: { width: round2(designWidthMm), height: round2(designHeightMm) },
    designPx: { width: mmToPixels(designWidthMm, dpi), height: mmToPixels(designHeightMm, dpi) },
    marginMm: round2(marginMm),
    overlapMm: round2(overlapMm),
    cols,
    rows,
    totalSheets,
    utilization,
    tiles,
  };
}

export function computeStencilTiling({
  designWidthMm,
  designHeightMm,
  paper = "a4",
  orientation = "auto",
  marginMm = 10,
  overlapMm = 8,
  dpi = 300,
}) {
  assertPositive(designWidthMm, "designWidthMm");
  assertPositive(designHeightMm, "designHeightMm");
  assertPositive(dpi, "dpi");
  if (typeof marginMm !== "number" || !Number.isFinite(marginMm) || marginMm < 0) {
    throw new RangeError("marginMm must be a non-negative finite number");
  }
  if (typeof overlapMm !== "number" || !Number.isFinite(overlapMm) || overlapMm < 0) {
    throw new RangeError("overlapMm must be a non-negative finite number");
  }

  const basePaper = resolvePaper(paper);
  if (orientation === "portrait" || orientation === "landscape") {
    return layoutForOrientation(designWidthMm, designHeightMm, basePaper, orientation, marginMm, overlapMm, dpi);
  }
  if (orientation !== "auto") {
    throw new RangeError(`Unsupported orientation: ${orientation}`);
  }

  const portrait = layoutForOrientation(designWidthMm, designHeightMm, basePaper, "portrait", marginMm, overlapMm, dpi);
  const landscape = layoutForOrientation(designWidthMm, designHeightMm, basePaper, "landscape", marginMm, overlapMm, dpi);

  if (landscape.totalSheets < portrait.totalSheets) return landscape;
  if (portrait.totalSheets < landscape.totalSheets) return portrait;
  return landscape.cols < portrait.cols ? landscape : portrait;
}

export function estimateMinLineWidthMm({
  strokeWidthPx,
  designWidthPx,
  targetWidthMm,
  thresholdMm = 0.5,
}) {
  assertPositive(strokeWidthPx, "strokeWidthPx");
  assertPositive(designWidthPx, "designWidthPx");
  assertPositive(targetWidthMm, "targetWidthMm");
  assertPositive(thresholdMm, "thresholdMm");

  const lineWidthMm = round2((strokeWidthPx / designWidthPx) * targetWidthMm);
  return {
    lineWidthMm,
    thresholdMm,
    thermalSafe: lineWidthMm >= thresholdMm,
  };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildCalibrationRulerSvg({
  lengthMm = 50,
  tickStepMm = 5,
  label = "50 mm true-scale check (print at 100%, no Fit-to-Page)",
} = {}) {
  assertPositive(lengthMm, "lengthMm");
  assertPositive(tickStepMm, "tickStepMm");

  const padX = 2;
  const widthMm = round2(lengthMm + padX * 2);
  const heightMm = 12;
  const ticks = [];
  for (let x = 0; x <= lengthMm + 1e-6; x += tickStepMm) {
    const pos = round2(padX + x);
    const isMajor = Math.abs(x % 10) < 1e-6 || Math.abs(x - lengthMm) < 1e-6;
    const tickH = isMajor ? 4.2 : 2.4;
    ticks.push(`<line x1="${pos}" y1="6.5" x2="${pos}" y2="${round2(6.5 - tickH)}" stroke="#000" stroke-width="0.3" />`);
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}">`,
    `<line x1="${padX}" y1="6.5" x2="${round2(padX + lengthMm)}" y2="6.5" stroke="#000" stroke-width="0.35" />`,
    ...ticks,
    `<text x="${padX}" y="10.5" font-family="sans-serif" font-size="2.6" fill="#000">${escapeXml(label)}</text>`,
    `</svg>`,
  ].join("");
}
