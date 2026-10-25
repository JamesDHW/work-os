export const HTTP_PARTIAL_CONTENT = 206;
export const HTTP_RANGE_NOT_SATISFIABLE = 416;
/** `bytes 6-15/16` → 16. */
export const CONTENT_RANGE_TOTAL = /\/(\d+)$/u;
