/** ⌥Space (Alt+Space): `code`, since macOS turns ⌥Space into a non-breaking space in `key`. */
export const isVoiceShortcut = (event: Pick<KeyboardEvent, "altKey" | "code" | "metaKey" | "ctrlKey">): boolean =>
  event.altKey && event.code === "Space" && !event.metaKey && !event.ctrlKey;
