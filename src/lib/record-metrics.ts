import type { VinylFormat } from "./project-schema";

export interface RecordMetrics {
  /** Vinyl diameter in inches (12" LP/Gatefold vs 10" Single) */
  diameterInches: 12 | 10;
  /** Relative jacket scale factor for wall/crate proportions */
  scaleFactor: number;
  /** Playback speed in RPM */
  rpm: "33⅓" | "45";
  /** Compact format badge for divider/catalog display */
  shortLabel: string;
  /** Full pressing specification */
  label: string;
  /** Whether the pressing uses a double-LP gatefold jacket */
  isGatefold: boolean;
}

const RECORD_DIMENSIONS: Record<VinylFormat, RecordMetrics> = {
  gatefold: {
    diameterInches: 12,
    scaleFactor: 1,
    rpm: "33⅓",
    shortLabel: '12" GATEFOLD',
    label: '12" Gatefold · 180g · 33⅓ RPM',
    isGatefold: true,
  },
  lp: {
    diameterInches: 12,
    scaleFactor: 0.98,
    rpm: "33⅓",
    shortLabel: '12" LP',
    label: '12" LP · 33⅓ RPM',
    isGatefold: false,
  },
  single: {
    diameterInches: 10,
    scaleFactor: 0.86,
    rpm: "45",
    shortLabel: '10" SINGLE',
    label: '10" Single · 45 RPM',
    isGatefold: false,
  },
};

/** Returns physical scale, RPM, and pressing labels for a vinyl format. */
export function getRecordMetrics(format: VinylFormat): RecordMetrics {
  return RECORD_DIMENSIONS[format];
}
