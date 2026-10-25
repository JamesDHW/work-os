import type { Tone } from "../Dot/Dot.tsx";
import type { ToastTone } from "./toasts.state.ts";

export const TOAST_DOT_TONES = { info: "info", success: "success", danger: "danger" } as const satisfies Readonly<Record<ToastTone, Tone>>;
