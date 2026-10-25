export const DEVICE_STATE_TEXT = {
  unsupported: "This browser cannot receive push notifications here. Open work-os over HTTPS — on a phone, its Tailscale address — and on iPhone add it to the home screen first.",
  denied: "Notifications are blocked for this site. Allow them in the browser's settings, then turn them on here.",
  off: "Notifications are off on this device.",
  on: "Notifications are on for this device. A run that needs you sends one here.",
} as const;
