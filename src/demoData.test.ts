import { describe, expect, it } from "vitest";
import { addBall, newMatch, rematch, startInnings } from "./engine/engine";
import type { BallInput, Match, Rules, Team } from "./engine/types";
import { leaders, matchTotals, playerPool, profile } from "./stats";
import { milestones, overview, records } from "./records";
import { knownNames } from "./kittyView";
import { emptyKitty } from "./kitty";

const base: Rules = { overs: 1, extraRun: true, rebowl: true, freeHit: false, lastManStands: false, oneTipCatch: false, wall: "none", tipAndRun: false, maxOversPerBowler: null };
const team = (name: string, names: string[]): Team => ({ name, players: names.map((n, i) => ({ id: `${name}${i}`, name: n })) });
const play = (m: Match, ...b: BallInput[]) => b.reduce(addBall, m);

function finished(names: [string[], string[]], demo: boolean): Match {
  let m = newMatch([team("X", names[0]), team("Y", names[1])], base);
  if (demo) m.demo = true;
  m = startInnings(m, "X0", "X1", "Y0");
  m = play(m, ...Array.from({ length: 6 }, () => ({ runs: 6 })));
  m = startInnings(m, "Y0", "Y1", "X0");
  return play(m, ...Array.from({ length: 6 }, () => ({ runs: 0 })));
}

describe("the demo match stays out of real data", () => {
  const demo = finished([["Aarav", "Vihaan"], ["Rohan", "Arjun"]], true);
  const real = finished([["Rahul", "Amit"], ["Sam", "Jay"]], false);
  const all = [demo, real];

  it("is not suggested as a player played before", () => {
    expect(playerPool(all, [])).toEqual(["Rahul", "Amit", "Sam", "Jay"]);
    expect(knownNames([], all, emptyKitty())).not.toContain("Aarav");
  });

  it("does not count in the Home totals", () => {
    expect(matchTotals(all)).toEqual(matchTotals([real]));
  });

  it("does not feed stats or the Gully Book", () => {
    expect(leaders(all, "limited").map((l) => l.name)).not.toContain("Aarav");
    expect(profile(all, "Aarav", "limited").matches).toBe(0);
    expect(overview(all, "limited").played).toBe(1);
    expect(records(all, "limited").highestScore?.name).toBe("Rahul");
    expect(milestones(all, "limited").map((p) => p.name)).not.toContain("Aarav");
  });

  it("a rematch of the demo is still the demo", () => {
    expect(rematch(demo).demo).toBe(true);
    expect(rematch(real).demo).toBeUndefined();
  });
});
