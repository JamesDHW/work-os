export const DEVICE_STATE_TEXT = {
  unsupported: "This browser cannot receive push notifications here. Open work-os over HTTPS — on a phone, its Tailscale address — and on iPhone add it to the home screen first.",
  denied: "Notifications are blocked for this site. Allow them in the browser's settings, then turn them on here.",
  off: "Notifications are off on this device.",
  on: "Notifications are on for this device. A run that needs you sends one here.",
} as const;

export const PERMISSION_LABELS = {
  unsupported: "Not available here",
  denied: "Blocked",
  default: "Not asked yet",
  granted: "Allowed",
} as const;

/** How long after a test the page waits for its service worker to say the push arrived. */
export const TEST_RECEIPT_WAIT_MILLISECONDS = 15_000;

export const TEST_NOT_RECEIVED_HINT =
  "Not received in this browser yet. Check System Settings → Notifications for this browser on macOS, turn off Focus, and with Safari keep work-os in the Dock.";
