export interface PaperSize {
  name?: string;
  widthMm: number;
  heightMm: number;
}

export type PaperPresetKey = "a4" | "letter" | "legal" | "thermal-a4" | "thermal-legal";
export type LengthUnit = "mm" | "cm" | "in" | "inch" | "inches";
export type PageOrientation = "auto" | "portrait" | "landscape";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StencilTile {
  index: number;
  row: number;
  col: number;
  label: string;
  sourceRectMm: Rect;
  sourceRectPx: Rect;
  sheetOffsetMm: { x: number; y: number };
  overlapEdges: { top: number; right: number; bottom: number; left: number };
}

export interface StencilTilingOptions {
  designWidthMm: number;
  designHeightMm: number;
  paper?: PaperPresetKey | PaperSize;
  orientation?: PageOrientation;
  marginMm?: number;
  overlapMm?: number;
  dpi?: number;
}

export interface StencilTilingPlan {
  paperName: string;
  orientation: "portrait" | "landscape";
  dpi: number;
  paperMm: { width: number; height: number };
  printableMm: { width: number; height: number };
  designMm: { width: number; height: number };
  designPx: { width: number; height: number };
  marginMm: number;
  overlapMm: number;
  cols: number;
  rows: number;
  totalSheets: number;
  utilization: number;
  tiles: StencilTile[];
}

export interface LineWidthCheckOptions {
  strokeWidthPx: number;
  designWidthPx: number;
  targetWidthMm: number;
  thresholdMm?: number;
}

export interface LineWidthCheckResult {
  lineWidthMm: number;
  thresholdMm: number;
  thermalSafe: boolean;
}

export interface CalibrationRulerOptions {
  lengthMm?: number;
  tickStepMm?: number;
  label?: string;
}

export declare const PAPER_PRESETS: Readonly<Record<PaperPresetKey, Readonly<Required<PaperSize>>>>;
export declare function toMillimeters(value: number, unit?: LengthUnit): number;
export declare function mmToPixels(mm: number, dpi?: number): number;
export declare function mmToPoints(mm: number): number;
export declare function computeStencilTiling(options: StencilTilingOptions): StencilTilingPlan;
export declare function estimateMinLineWidthMm(options: LineWidthCheckOptions): LineWidthCheckResult;
export declare function buildCalibrationRulerSvg(options?: CalibrationRulerOptions): string;
