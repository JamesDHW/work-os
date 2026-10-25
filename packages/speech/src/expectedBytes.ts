import { CONTENT_RANGE_TOTAL } from "./speechFiles.constants.ts";

const readRangeTotal = (response: Response): number | null => {
  const total = CONTENT_RANGE_TOTAL.exec(response.headers.get("content-range") ?? "")?.[1];
  return total === undefined ? null : Number(total);
};

/** The full size of the file a response is part of: Content-Range's total for a resumed download, else Content-Length. */
export const expectedBytes = (response: Response, alreadyReceived: number): number | null => {
  const rangeTotal = readRangeTotal(response);
  if (rangeTotal !== null) return rangeTotal;

  const length = response.headers.get("content-length");
  return length === null ? null : alreadyReceived + Number(length);
};
