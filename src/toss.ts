import type { Match, Side } from "./engine/types";

export type Toss = NonNullable<Match["toss"]>;

/** A toss done on the ground, or by the in-app coin: who won it and what they chose. */
export const tossWon = (winner: Side, choice: "bat" | "bowl"): Toss => ({ winner, choice });

/** No toss at all: the scorer just says which side bats first. */
export const noToss = (batFirst: Side): Toss => ({ winner: batFirst, choice: "bat", skipped: true });

/** A random coin for "Flip a coin for us": which side wins and the face it lands on. */
export function flipCoin(rand: () => number = Math.random): { winner: Side; face: "HEADS" | "TAILS" } {
  return { winner: rand() < 0.5 ? 0 : 1, face: rand() < 0.5 ? "HEADS" : "TAILS" };
}

/** "Rockets won the toss, chose to bowl", or null when there was no real toss. */
export function tossLine(m: Match): string | null {
  if (!m.toss || m.toss.skipped) return null;
  return `${m.teams[m.toss.winner].name} won the toss, chose to ${m.toss.choice}`;
}
