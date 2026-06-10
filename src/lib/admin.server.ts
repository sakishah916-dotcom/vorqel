// Server-only admin passcode. This file is excluded from client bundles by the
// `.server.ts` suffix, so the value never ships to the browser.
export const ADMIN_PASSCODE = "Sakisaki@";

export function isValidPasscode(value: string | null | undefined) {
  if (!value) return false;
  // constant-time-ish comparison
  if (value.length !== ADMIN_PASSCODE.length) return false;
  let mismatch = 0;
  for (let i = 0; i < value.length; i++) {
    mismatch |= value.charCodeAt(i) ^ ADMIN_PASSCODE.charCodeAt(i);
  }
  return mismatch === 0;
}
