/** Internal types for the sentence-focus feature. */

/**
 * A single bounding box (in PDF page coordinate space) for a portion of text.
 * One sentence may span multiple boxes when it wraps across lines.
 */
export type BoundingBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** A sentence extracted from the page text layer, with all its bounding boxes. */
export type MappedSentence = {
  text: string;
  /** One box per visual line segment the sentence occupies. */
  boxes: BoundingBox[];
};

/**
 * Result returned by the text mapper service.
 * When the PDF has no text layer (scanned), `isScanned` is true and `sentences` is empty.
 */
export type MappedTextResult =
  | { isScanned: false; sentences: MappedSentence[] }
  | { isScanned: true; sentences: [] };
