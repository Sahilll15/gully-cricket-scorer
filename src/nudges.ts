/** Small, pure rules for the help, tips and backup nudges. Shared by the app and the web. */

export const DAY_MS = 24 * 60 * 60 * 1000;
export const PROMO_SNOOZE_DAYS = 14;

/** True once the snooze from a dismissal has run out (or it was never dismissed). */
export function snoozeOver(dismissedAt: number | null, now: number, days = PROMO_SNOOZE_DAYS): boolean {
  if (dismissedAt === null || !Number.isFinite(dismissedAt)) return true;
  return now - dismissedAt >= days * DAY_MS || now < dismissedAt;
}

/** Reads a stored timestamp; anything unreadable counts as never dismissed. */
export function parseStamp(v: string | null | undefined): number | null {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function showBackupPromo(p: { supported: boolean; signedIn: boolean; matches: number; dismissedAt: number | null; now: number }): boolean {
  return p.supported && !p.signedIn && p.matches >= 2 && snoozeOver(p.dismissedAt, p.now);
}

export const BACKUP_PROMO_TEXT = "Back up your matches. Sign in once and get them back on any phone.";

export type LiveTip = "undo" | "fixBall" | "overs";
export const LIVE_TIPS: Record<LiveTip, string> = {
  undo: "Wrong tap? Undo takes back the last ball, and Redo puts it back.",
  fixBall: "Tap a ball in this over to fix it, like turning a 1 into a wide.",
  overs: "Tap the overs under the score to change the overs for this innings.",
};

/** The one tip to show now, in order of need, or null. Never before the first legal ball. */
export function pickLiveTip(seen: ReadonlySet<LiveTip>, ctx: { legal: number; ballsThisOver: number; canChangeOvers: boolean }): LiveTip | null {
  if (ctx.legal < 1) return null;
  if (!seen.has("undo")) return "undo";
  if (!seen.has("fixBall") && ctx.ballsThisOver >= 2) return "fixBall";
  if (!seen.has("overs") && ctx.canChangeOvers && ctx.legal >= 6) return "overs";
  return null;
}

export const FEEDBACK_EMAIL = "chalkesahil1015@gmail.com";

export function feedbackMailto(where: string): string {
  const body = `\n\n\n${where}`;
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent("Gully Scorer feedback")}&body=${encodeURIComponent(body)}`;
}

export const HELP_FAQ: { q: string; a: string }[] = [
  { q: "How do I start a match?", a: "Tap Start new match on Home. Add the two teams and players, pick the overs and rules, then start. You can also try a demo match first." },
  { q: "How do I score a ball?", a: "Tap the runs on the keypad after each ball: 0 to 6, or Out for a wicket. Tapped the wrong one? Undo takes back the last ball and Redo puts it back. Tap any ball in this over to fix it." },
  { q: "Wides, no-balls and other extras", a: "Tap Wide, No ball, Bye or Leg bye first, then the runs taken off that ball. A wide or no-ball adds a run and is bowled again." },
  { q: "Can I change the rules or overs mid-match?", a: "Yes. Tap the overs under the score, or open More and pick Change overs. Rules are under More too, and every change shows in the change log." },
  { q: "How do friends follow the match live?", a: "Tap Go live on the scoring screen and send the link on WhatsApp, or share the 6-letter code. Friends tap Watch a live match and type it in." },
  { q: "How do I move scoring to another phone?", a: "Open Go live and tap Move scoring to another phone, then send the link to that phone. It picks up from the same ball." },
  { q: "Will I lose my matches?", a: "Matches stay on this phone. Sign in once to back them up and get them back on any phone. You can also save a backup file from the account button." },
  { q: "What are Kitty and Gully Book?", a: "Kitty tracks who paid for the ball and splits the cost. Gully Book keeps records, milestones and bragging rights from every match." },
];
