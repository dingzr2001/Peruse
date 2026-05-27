/** Maximum ms to wait for an LLM request before aborting. */
export const LLM_TIMEOUT_MS = 30_000;

/**
 * Soft token budget for the full request payload (system + history + selected text).
 * History is truncated from the oldest messages when this limit is approached.
 * Conservative enough to fit 4k-context models while leaving room for the completion.
 */
export const MAX_CONTEXT_TOKENS = 3_000;

/** Maximum number of past messages to include in conversation history. */
export const MAX_HISTORY_MESSAGES = 20;

/** Default zoom scale applied when a PDF is first opened. */
export const DEFAULT_PDF_SCALE = 1.0;

/** Zoom delta applied per zoom-in / zoom-out action. */
export const PDF_SCALE_STEP = 0.25;

/** Minimum and maximum allowed zoom levels. */
export const PDF_SCALE_MIN = 0.25;
export const PDF_SCALE_MAX = 4.0;
