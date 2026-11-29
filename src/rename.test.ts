import { describe, expect, it } from "vitest";
import { addBall, newMatch, renamePlayer, renameProblem, startInnings, startSolo } from "./engine/engine";
import type { BallInput, Match, Rules, Team } from "./engine/types";
import { leaders, playerPool } from "./stats";
import { milestones } from "./records";

const base: Rules = { overs: 1, extraRun: true, rebowl: true, freeHit: false, lastManStands: false, oneTipCatch: false, wall: "none", tipAndRun: false, maxOversPerBowler: null };
const placeholders = (p: string): Team => ({ name: `Team ${p}`, players: [1, 2, 3].map((i) => ({ id: `${p}${i}`, name: `Player ${i}` })) });
const play = (m: Match, ...b: BallInput[]) => b.reduce(addBall, m);

/** A quick match: Player 1 of Team A hits 36 off 6, then Team B blocks out. */
function quick(): Match {
  let m = newMatch([placeholders("A"), placeholders("B")], base);
  m = startInnings(m, "A1", "A2", "B1");
  m = play(m, ...Array.from({ length: 6 }, () => ({ runs: 6 })));
  m = startInnings(m, "B1", "B2", "A1");
  return play(m, ...Array.from({ length: 6 }, () => ({ runs: 0 })));
}

describe("renaming a player mid-match", () => {
  it("placeholder players are left out of stats until they get a name", () => {
    const m = quick();
    expect(m.status).toBe("done");
    expect(leaders([m], "limited")).toEqual([]);
    expect(playerPool([m], [])).toEqual([]);
  });

  it("a renamed Player N counts in stats, name suggestions and the Gully Book", () => {
    const m = renamePlayer(quick(), "A1", "  Rahul ");
    expect(m.teams[0].players[0].name).toBe("Rahul");
    expect(leaders([m], "limited").map((l) => [l.name, l.runs])).toEqual([["Rahul", 36]]);
    expect(playerPool([m], [])).toEqual(["Rahul"]);
    expect(milestones([m], "limited").map((p) => p.name)).toEqual(["Rahul"]);
  });

  it("keeps names unique within a team", () => {
    const m = renamePlayer(quick(), "A1", "Rahul");
    expect(renameProblem(m, "A2", "rahul")).toBe("rahul is already in this team");
    expect(renamePlayer(m, "A2", "rahul")).toBe(m);
    expect(renameProblem(m, "A2", " ")).toBe("Type a name");
    expect(renameProblem(m, "B1", "Rahul")).toBeNull();
  });

  it("renames a solo player in both of the teams solo keeps", () => {
    const m = renamePlayer(startSolo([{ id: "p1", name: "Player 1" }, { id: "p2", name: "Player 2" }], {}), "p1", "Asha");
    expect(m.teams.map((t) => t.players[0].name)).toEqual(["Asha", "Asha"]);
  });
});
