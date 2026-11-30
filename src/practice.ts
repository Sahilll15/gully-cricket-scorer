import type { Extra, Match } from "./engine/types";

// The guided first over: one step at a time on a throwaway match, with only the right tap moving it on.

export type PracticeStep = "four" | "wide" | "wideRuns" | "out" | "how" | "undo" | "done";

export type PracticeAction =
  | { t: "run"; runs: number }
  | { t: "extra"; extra: Extra }
  | { t: "cancel" }        // Cancel on the armed extra
  | { t: "out" }           // the Out key
  | { t: "wicket" }        // the wicket sheet was confirmed
  | { t: "closeWicket" }   // the wicket sheet was closed without a wicket
  | { t: "undo" };

export const PRACTICE_START: PracticeStep = "four";

/** The step after this tap, or null when the tap is not the one being asked for and must be ignored. */
export function practiceNext(step: PracticeStep, a: PracticeAction): PracticeStep | null {
  switch (step) {
    case "four": return a.t === "run" && a.runs === 4 ? "wide" : null;
    case "wide": return a.t === "extra" && a.extra === "wd" ? "wideRuns" : null;
    case "wideRuns": return a.t === "run" && a.runs === 0 ? "out" : a.t === "cancel" ? "wide" : null;
    case "out": return a.t === "out" ? "how" : null;
    case "how": return a.t === "wicket" ? "undo" : a.t === "closeWicket" ? "out" : null;
    case "undo": return a.t === "undo" ? "done" : null;
    case "done": return null;
  }
}

/** The one control to light up for a step. "sheet" means the wicket sheet is open and owns the screen. */
export type PracticeTarget = { kind: "run"; runs: number } | { kind: "extra"; extra: Extra } | { kind: "out" } | { kind: "undo" } | { kind: "sheet" } | null;

export function practiceTarget(step: PracticeStep): PracticeTarget {
  switch (step) {
    case "four": return { kind: "run", runs: 4 };
    case "wide": return { kind: "extra", extra: "wd" };
    case "wideRuns": return { kind: "run", runs: 0 };
    case "out": return { kind: "out" };
    case "how": return { kind: "sheet" };
    case "undo": return { kind: "undo" };
    case "done": return null;
  }
}

export const PRACTICE_STEPS = 4;

/** What the coach card says. `n` is the step out of PRACTICE_STEPS; a two-tap step keeps its number. */
export const PRACTICE_TEXT: Record<PracticeStep, { n: number; text: string }> = {
  four: { n: 1, text: "The batter hit a four. Tap 4." },
  wide: { n: 2, text: "The next ball is a wide. Tap Wide." },
  wideRuns: { n: 2, text: "Now tap Wd. That is a wide with no runs taken." },
  out: { n: 3, text: "Bowled! Tap Out." },
  how: { n: 3, text: "Pick how the batter got out, then confirm." },
  undo: { n: 4, text: "Oops, that was not out. Tap Undo." },
  done: { n: 4, text: "You're ready" },
};

export const PRACTICE_LABEL = "Practice scoring, 30 seconds";
export const PRACTICE_DONE_TITLE = "You're ready";
export const PRACTICE_DONE_BODY = "Runs, extras, Out and Undo. That is all scoring takes.";

/** Marks a match as practice. It is a demo too, so stats, Gully Book, Home totals and name suggestions skip it. */
export const asPractice = (m: Match): Match => ({ ...m, demo: true, practice: true });

/** Practice matches are throwaway: this drops any that were left behind, like after the app was closed mid-practice. */
export const dropPractice = (ms: Match[]): Match[] => (ms.some((m) => m.practice) ? ms.filter((m) => !m.practice) : ms);
