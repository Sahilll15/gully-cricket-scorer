import { describe, expect, it } from "vitest";
import { addBall as add, afterWicket, needsBowler, newMatch, replay, setBowler, startInnings, swapStrike, undo } from "./engine/engine";
import type { BallInput, Match, Rules, Team } from "./engine/types";
import { ballChipLabel, ballMilestones, ballWords, scoreSpeech, undoText } from "./liveMoments";

const base: Rules = { overs: 20, extraRun: true, rebowl: true, freeHit: false, lastManStands: false, oneTipCatch: false, wall: "none", tipAndRun: false, maxOversPerBowler: null };
const team = (p: string, n = 6): Team => ({ name: p, players: Array.from({ length: n }, (_, i) => ({ id: `${p}${i + 1}`, name: `${p}${i + 1}` })) });
/** Adds a ball, picking the next bowler first when an over has just ended: B2 after B1, else B1. */
const addBall = (m: Match, b: BallInput) => {
  const i = m.innings.length - 1;
  return add(needsBowler(m, i) ? setBowler(m, m.innings[i].bowler === "B1" ? "B2" : "B1") : m, b);
};
/** Swaps strike first if needed, so the next ball is faced by `id`. */
const facing = (m: Match, id: string) => (replay(m, m.innings.length - 1).striker === id ? m : swapStrike(m));
const r = (runs: number): BallInput => ({ runs });
const out = (m: Match): Match =>
  addBall(m, { runs: 0, wicket: { kind: "bowled", out: "s", newId: afterWicket(m, m.innings.length - 1).fresh[0]?.id ?? null } });
const start = () => startInnings(newMatch([team("A"), team("B")], base), "A1", "A2", "B1");

/** Undo the last thing and describe it, the way the store does. */
function undone(m: Match) {
  const res = undo(m);
  return { match: res.match, text: undoText(m, res.match, res.popped) };
}

describe("undo feedback", () => {
  it("names the shot and the batter it was taken from", () => {
    expect(undone(addBall(start(), r(4))).text).toBe("Took back: FOUR to A1");
    expect(undone(addBall(start(), r(6))).text).toBe("Took back: SIX to A1");
    expect(undone(addBall(start(), r(1))).text).toBe("Took back: 1 run to A1");
  });

  it("says extras without blaming a batter", () => {
    expect(undone(addBall(start(), { runs: 1, extra: "wd" })).text).toBe("Took back: wide plus 1");
    expect(undone(addBall(start(), { runs: 2, extra: "lb" })).text).toBe("Took back: 2 leg byes");
  });

  it("names who was out on a wicket", () => {
    expect(undone(out(start())).text).toBe("Took back: wicket of A1");
  });

  it("shows a strike swap instead of quietly eating it", () => {
    const m = swapStrike(addBall(start(), r(4)));
    const first = undone(m);
    expect(first.text).toBe("Took back: strike swap. A1 on strike");
    // The ball is still there: only a second Undo removes it.
    expect(first.match.innings[0].events).toHaveLength(1);
    expect(undone(first.match).text).toBe("Took back: FOUR to A1");
  });

  it("says when there was nothing to undo", () => {
    expect(undone(start()).text).toBe("Nothing to take back");
  });
});

describe("live milestones", () => {
  it("fires a fifty once, on the ball that crosses 50", () => {
    let m = start();
    for (let i = 0; i < 8; i++) m = addBall(facing(m, "A1"), r(6));
    const next = addBall(facing(m, "A1"), r(4));
    expect(ballMilestones(m, next)).toEqual([{ kind: "50", id: "A1", text: "A1's FIFTY, 52 off 9" }]);
    expect(ballMilestones(next, addBall(facing(next, "A1"), r(4)))).toEqual([]);
  });

  it("fires a hundred", () => {
    let m = start();
    for (let i = 0; i < 16; i++) m = addBall(facing(m, "A1"), r(6));
    m = facing(m, "A1");
    expect(ballMilestones(m, addBall(m, r(4))).map((x) => x.kind)).toEqual(["100"]);
  });

  it("fires one hat-trick line, with figures, on the third wicket in a row", () => {
    let m = out(out(start()));
    const got = ballMilestones(m, (m = out(m)));
    expect(got.map((x) => x.kind)).toEqual(["hatTrick"]);
    expect(got[0].text).toBe("Hat-trick for B1, 3 for 0");
  });

  it("fires a five wicket haul without a hat-trick when the wickets are apart", () => {
    // B1 bowls overs 1 and 3 with a wicket every other ball; B2 bowls a maiden in between.
    let m = start();
    for (let i = 0; i < 3; i++) m = addBall(out(m), r(0));
    for (let i = 0; i < 6; i++) m = addBall(m, r(0));
    m = addBall(out(m), r(0));
    const fifth = out(m);
    expect(ballMilestones(m, fifth).map((x) => x.kind)).toEqual(["5w"]);
  });

  it("is quiet on an ordinary ball", () => {
    const m = start();
    expect(ballMilestones(m, addBall(m, r(6)))).toEqual([]);
  });
});

describe("words for TalkBack", () => {
  it("reads the score after a ball", () => {
    expect(scoreSpeech(addBall(addBall(start(), r(4)), r(1)))).toBe("5 for 0, 0.2 overs");
  });

  it("labels a ball chip and says it can be fixed", () => {
    expect(ballChipLabel({ t: "ball", runs: 1, extra: "wd", bowler: "B1" }, 3, true)).toBe("Ball 3, wide plus 1. Double tap to fix");
    expect(ballChipLabel({ t: "ball", runs: 0, bowler: "B1" }, 1, false)).toBe("Ball 1, dot ball");
    expect(ballWords({ t: "ball", runs: 2, overthrow: 4, bowler: "B1" })).toBe("2 runs plus 4 overthrow");
  });
});
