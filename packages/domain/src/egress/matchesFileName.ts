const toPattern = (glob: string): RegExp => new RegExp(`^${glob.replaceAll(/[.+^${}()|[\]\\]/gu, "\\$&").replaceAll("*", ".*")}$`, "u");

/** A file's own name (not its path) against names with `*` wildcards, such as `.env.*` or `*.pem`. */
export const matchesFileName = (fileName: string, patterns: readonly string[]): boolean => patterns.some((pattern) => toPattern(pattern).test(fileName));
