/**
 * Clean hook for later push notifications. Does not send anything.
 * Call from Settings when wiring a real push provider.
 */
export type PushHookResult = "unsupported" | "granted" | "denied" | "default";

export async function requestPushPermission(): Promise<PushHookResult> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  const result = await Notification.requestPermission();
  return result;
}

export function getPushPermission(): PushHookResult {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}
