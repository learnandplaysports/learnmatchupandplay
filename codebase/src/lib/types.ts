export type Gender = "woman" | "man";
export type Role = "player" | "coach";
export type Status = "pending" | "approved" | "rejected";

export type MatchPreference = "opposite" | "same" | "any";

export interface Player {
  id: string;
  name: string;
  gender: Gender;
  birthdate: string;
  city: string;
  country: string;
  bio: string;
  ntrp: string;
  playStyle: string[];
  availability: string[];
  goal: string;
  avatar: string;
  photo: string;
  onboarded: boolean;
  role: Role;
  status: Status;
  coach: string;
  headline: string;
  credentials: string;
  rate: number;
  subscriptionActive: boolean;
  isAdmin: boolean;
  matchPreference: MatchPreference;
  email?: string;
  collectionId: string;
  collectionName: string;
  expand?: { coach?: Player };
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  amount: number;
  currency: string;
  interval: "month" | "year";
  description: string;
  active: boolean;
}

export interface Match {
  id: string;
  userA: string;
  userB: string;
  created: string;
  expand?: { userA?: Player; userB?: Player };
}

export interface Message {
  id: string;
  match: string;
  sender: string;
  text: string;
  created: string;
}

export const QUICK_MESSAGES = [
  "Hey! Want to hit this week?",
  "Free this weekend for a set?",
  "I can book a court \u2014 morning or evening?",
  "What's your home court?",
];

export const NTRP_LEVELS = ["2.0", "2.5", "3.0", "3.5", "4.0", "4.5", "5.0"];
export const PLAY_STYLES = ["Singles", "Doubles", "Casual rallies"];
export const AVAILABILITY = ["Weekday mornings", "Weekday evenings", "Weekends"];
export const GOALS = ["Just tennis", "Open to romance", "Both"];

export function ageFromBirthdate(birthdate: string): number | null {
  if (!birthdate) return null;
  const d = new Date(birthdate);
  if (isNaN(d.getTime())) return null;
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
}
