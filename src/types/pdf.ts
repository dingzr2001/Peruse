/** A successfully loaded PDF document. */
export type PdfDocument = {
  /** Absolute path on the local filesystem. */
  filePath: string;
  numPages: number;
};

/** Display metadata for a single rendered page. */
export type PageInfo = {
  pageNumber: number;
  /** Rendered width in CSS pixels at the current scale. */
  width: number;
  /** Rendered height in CSS pixels at the current scale. */
  height: number;
};

/**
 * A single text span from PDF.js's `PDFPageProxy.getTextContent()`.
 * Mirrors the shape of `pdf.js` TextItem so callers don't depend on the
 * raw pdf.js type directly.
 */
export type TextItem = {
  str: string;
  /** 6-element transform matrix: [scaleX, skewX, skewY, scaleY, tx, ty] */
  transform: [number, number, number, number, number, number];
  width: number;
  height: number;
  dir: string;
  fontName: string;
  /** True when this item is only whitespace (PDF.js marks these separately). */
  hasEOL: boolean;
};
