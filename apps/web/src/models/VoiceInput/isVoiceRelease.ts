/** Letting go of either key of ⌥Space ends push-to-talk. */
export const isVoiceRelease = (event: Pick<KeyboardEvent, "code" | "key">): boolean => event.code === "Space" || event.key === "Alt";
