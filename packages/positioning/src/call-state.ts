export type CallState = "ringing" | "active" | "ended";
export type CallEvent =
  | "accept"
  | "decline"
  | "cancel"
  | "timeout"
  | "hangup"
  | "ice_failed";

export function transition(state: CallState, event: CallEvent): CallState {
  if (state === "ringing" && event === "accept") return "active";
  if (state === "ringing" && ["decline", "cancel", "timeout"].includes(event)) return "ended";
  if (state === "active" && ["hangup", "ice_failed"].includes(event)) return "ended";
  throw new Error(`Invalid call transition: ${state} -> ${event}`);
}
