/** A value at a path in the run spec, which reaches the browser as untyped JSON. */
export const readSpecValue = (spec: unknown, path: readonly string[]): unknown => {
  const [key, ...rest] = path;
  if (key === undefined) return spec;

  const isObject = typeof spec === "object" && spec !== null;
  if (!isObject) return undefined;

  return readSpecValue(Reflect.get(spec, key), rest);
};

export const readSpecText = (spec: unknown, path: readonly string[]): string => {
  const value = readSpecValue(spec, path);
  const isPrintable = typeof value === "string" || typeof value === "number";
  return isPrintable ? String(value) : "—";
};

export const readSpecList = (spec: unknown, path: readonly string[]): readonly string[] => {
  const value = readSpecValue(spec, path);
  if (!Array.isArray(value)) return [];

  return value.map((entry) => (typeof entry === "string" ? entry : JSON.stringify(entry)));
};
