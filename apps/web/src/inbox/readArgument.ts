/** A string argument of an approval, or "". */
export const readText = (values: Readonly<Record<string, unknown>>, name: string): string => {
  const value = values[name];
  return typeof value === "string" ? value : "";
};

/** A list-of-strings argument of an approval, or []. */
export const readTextList = (values: Readonly<Record<string, unknown>>, name: string): readonly string[] => {
  const value = values[name];
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
};
