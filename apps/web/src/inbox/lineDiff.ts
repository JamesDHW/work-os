export type LineChange = {
  readonly kind: "same" | "added" | "removed";
  readonly text: string;
};

/** A line diff by longest common subsequence; fine for a standard's few dozen lines. */
export const lineDiff = (before: string, after: string): readonly LineChange[] => {
  const left = before.split("\n");
  const right = after.split("\n");
  const lastRow = right.map(() => 0).concat(0);
  return walk(left, right, buildTable(left, right, left.length - 1, lastRow, [lastRow]), 0, 0);
};

// lengths[i][j] is the longest common subsequence of left from i and right from j, built from the bottom row up.
const buildTable = (left: readonly string[], right: readonly string[], leftIndex: number, below: readonly number[], rows: readonly (readonly number[])[]): readonly (readonly number[])[] => {
  if (leftIndex < 0) return rows;

  const row = buildRow(left[leftIndex] ?? "", right, below, right.length - 1, [0]);
  return buildTable(left, right, leftIndex - 1, row, [row, ...rows]);
};

const buildRow = (leftLine: string, right: readonly string[], below: readonly number[], rightIndex: number, after: readonly number[]): readonly number[] => {
  if (rightIndex < 0) return after;

  const length = leftLine === right[rightIndex] ? (below[rightIndex + 1] ?? 0) + 1 : Math.max(below[rightIndex] ?? 0, after[0] ?? 0);
  return buildRow(leftLine, right, below, rightIndex - 1, [length, ...after]);
};

const walk = (left: readonly string[], right: readonly string[], lengths: readonly (readonly number[])[], leftIndex: number, rightIndex: number): readonly LineChange[] => {
  const leftLine = left[leftIndex];
  const rightLine = right[rightIndex];
  if (leftLine === undefined) return right.slice(rightIndex).map((text) => ({ kind: "added", text }));
  if (rightLine === undefined) return left.slice(leftIndex).map((text) => ({ kind: "removed", text }));
  if (leftLine === rightLine) return [{ kind: "same", text: leftLine }, ...walk(left, right, lengths, leftIndex + 1, rightIndex + 1)];

  const keepsLeft = (lengths[leftIndex + 1]?.[rightIndex] ?? 0) >= (lengths[leftIndex]?.[rightIndex + 1] ?? 0);
  if (keepsLeft) return [{ kind: "removed", text: leftLine }, ...walk(left, right, lengths, leftIndex + 1, rightIndex)];
  return [{ kind: "added", text: rightLine }, ...walk(left, right, lengths, leftIndex, rightIndex + 1)];
};

/** As unified-diff text for DiffView: "+ " added, "- " removed, two spaces unchanged. */
export const toUnifiedText = (changes: readonly LineChange[]): string =>
  changes.map((change) => `${{ same: " ", added: "+", removed: "-" }[change.kind]} ${change.text}`).join("\n");
