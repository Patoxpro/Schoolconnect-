import { z } from "zod";

export const roleSchema = z.enum(["admin", "teacher", "staff", "student", "parent"]);
export type Role = z.infer<typeof roleSchema>;

export const locationVisibilitySchema = z.enum([
  "all_authenticated", "staff_only", "teachers_and_admins", "off"
]);
export type LocationVisibility = z.infer<typeof locationVisibilitySchema>;

export const liveLocationSchema = z.object({
  level: z.enum(["room", "area", "campus"]),
  label: z.string(),
  roomId: z.string().uuid().optional(),
  updatedAt: z.string().datetime(),
  source: z.enum(["qr", "ml", "gps"])
});

export type CallState = "idle" | "calling" | "ringing" | "connecting" | "active" | "reconnecting" | "ended";

export interface CallSignaller {
  invite(payload: unknown): void;
  accept(callId: string): void;
  decline(callId: string): void;
  hangup(callId: string): void;
  offer(callId: string, sdp: string): void;
  answer(callId: string, sdp: string): void;
  iceCandidate(callId: string, candidate: string): void;
}

export interface NativeLocationSnapshot {
  fix?: { lat: number; lng: number; accuracy: number; timestamp: number };
  bssid?: string;
  rssi?: Record<string, number>;
  scannedAt: number;
  moving: boolean;
}
