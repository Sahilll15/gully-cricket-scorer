import { describe, expect, it } from "vitest";
import { firstBatting, newMatch } from "./engine/engine";
import type { Rules, Team } from "./engine/types";
import { flipCoin, noToss, tossLine, tossWon } from "./toss";
import { rematchMatch } from "./afterMatch";

const base: Rules = { overs: 2, extraRun: true, rebowl: true, freeHit: false, lastManStands: false, oneTipCatch: false, wall: "none", tipAndRun: false, maxOversPerBowler: null };
const team = (p: string): Team => ({ name: p, players: [1, 2].map((i) => ({ id: `${p}${i}`, name: `${p}${i}` })) });
const match = () => newMatch([team("Rockets"), team("Strikers")], base);

describe("toss", () => {
  it("a real toss decides who bats and is shown", () => {
    const m = { ...match(), toss: tossWon(1, "bowl") };
    expect(firstBatting(m)).toBe(0);
    expect(tossLine(m)).toBe("Strikers won the toss, chose to bowl");
  });

  it("skipping the toss still lets either side bat first, with no toss line", () => {
    const m = { ...match(), toss: noToss(1) };
    expect(firstBatting(m)).toBe(1);
    expect(tossLine(m)).toBeNull();
    expect(firstBatting({ ...match(), toss: noToss(0) })).toBe(0);
  });

  it("the coin can land either way", () => {
    expect(flipCoin(() => 0.1)).toEqual({ winner: 0, face: "HEADS" });
    expect(flipCoin(() => 0.9)).toEqual({ winner: 1, face: "TAILS" });
  });

  it("a rematch swaps who bats without claiming a toss", () => {
    const m = { ...match(), toss: tossWon(0, "bat"), status: "done" as const };
    const n = rematchMatch(m);
    expect(firstBatting(n)).toBe(1);
    expect(tossLine(n)).toBeNull();
  });
});
