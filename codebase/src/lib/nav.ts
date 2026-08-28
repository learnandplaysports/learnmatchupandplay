import type { Player } from "./types";

/** Where a given user should land based on admin flag, role, onboarding and approval state. */
export function homePath(u: Player | null): string {
  if (!u) return "/login";
  if (u.isAdmin) return "/admin";
  if (u.role === "coach") return u.onboarded ? "/coach" : "/coach/setup";
  // player
  if (!u.onboarded) return "/onboarding";
  if (u.status !== "approved") return "/pending";
  return "/discover";
}
