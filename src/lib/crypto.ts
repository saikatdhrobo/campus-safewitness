import crypto from "node:crypto";

const TOKEN_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTrackingToken(): string {
  const bytes = crypto.randomBytes(10);
  let raw = "";
  for (let i = 0; i < bytes.length; i++) {
    raw += TOKEN_CHARS[bytes[i] % TOKEN_CHARS.length];
  }
  return `${raw.slice(0, 2)}-${raw.slice(2, 6)}-${raw.slice(6, 10)}`;
}
