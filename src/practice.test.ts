import { describe, expect, it } from "vitest";
import * as E from "./engine/engine";
import { BASE_RULES } from "./presets";
import type { Match, Team } from "./engine/types";
import { leaders, matchTotals, playerPool, realMatches } from "./stats";
import { pickableMatches } from "./kittyView";
import {
  asPractice, dropPractice, PRACTICE_START, PRACTICE_STEPS, PRACTICE_TEXT, practiceNext, practiceTarget, type PracticeAction, type PracticeStep,
} from "./practice";

const team = (name: string, names: string[]): Team => ({ name, players: names.map((n, i) => ({ id: `${name[0]}${i + 1}`, name: n })) });
const fresh = (): Match => E.startInnings(E.newMatch([team("Alpha", ["Asha", "Bina", "Chetan"]), team("Zulu", ["Zed", "Yash", "Xavi"])], { ...BASE_RULES, overs: 2 }), "A1", "A2", "Z1");

const HAPPY: PracticeAction[] = [
  { t: "run", runs: 4 }, { t: "extra", extra: "wd" }, { t: "run", runs: 0 }, { t: "out" }, { t: "wicket" }, { t: "undo" },
];

describe("guided first over steps", () => {
  it("walks four, wide, out and undo to done", () => {
    let step: PracticeStep = PRACTICE_START;
    const seen: PracticeStep[] = [step];
    for (const a of HAPPY) { step = practiceNext(step, a)!; seen.push(step); }
    expect(seen).toEqual(["four", "wide", "wideRuns", "out", "how", "undo", "done"]);
  });

  it("ignores every tap that is not the one asked for", () => {
    const wrong: Record<PracticeStep, PracticeAction[]> = {
      four: [{ t: "run", runs: 6 }, { t: "run", runs: 0 }, { t: "extra", extra: "wd" }, { t: "out" }, { t: "undo" }],
      wide: [{ t: "run", runs: 4 }, { t: "extra", extra: "nb" }, { t: "extra", extra: "b" }, { t: "out" }, { t: "undo" }],
      wideRuns: [{ t: "run", runs: 4 }, { t: "run", runs: 1 }, { t: "out" }, { t: "undo" }, { t: "extra", extra: "nb" }],
      out: [{ t: "run", runs: 0 }, { t: "extra", extra: "wd" }, { t: "undo" }, { t: "wicket" }],
      how: [{ t: "run", runs: 1 }, { t: "undo" }, { t: "out" }],
      undo: [{ t: "run", runs: 4 }, { t: "out" }, { t: "extra", extra: "wd" }, { t: "wicket" }],
      done: [...HAPPY, { t: "cancel" }, { t: "closeWicket" }],
    };
    for (const step of Object.keys(wrong) as PracticeStep[]) for (const a of wrong[step]) expect(practiceNext(step, a), `${step} ${JSON.stringify(a)}`).toBeNull();
  });

  it("steps back when the armed wide is cancelled or the wicket sheet is closed", () => {
    expect(practiceNext("wideRuns", { t: "cancel" })).toBe("wide");
    expect(practiceNext("how", { t: "closeWicket" })).toBe("out");
  });

  it("lights up the control each step asks for", () => {
    expect(practiceTarget("four")).toEqual({ kind: "run", runs: 4 });
    expect(practiceTarget("wide")).toEqual({ kind: "extra", extra: "wd" });
    expect(practiceTarget("wideRuns")).toEqual({ kind: "run", runs: 0 });
    expect(practiceTarget("out")).toEqual({ kind: "out" });
    expect(practiceTarget("how")).toEqual({ kind: "sheet" });
    expect(practiceTarget("undo")).toEqual({ kind: "undo" });
    expect(practiceTarget("done")).toBeNull();
  });

  it("numbers the steps 1 to 4 and never goes backwards", () => {
    const order: PracticeStep[] = ["four", "wide", "wideRuns", "out", "how", "undo", "done"];
    const ns = order.map((s) => PRACTICE_TEXT[s].n);
    expect(ns).toEqual([...ns].sort((a, b) => a - b));
    expect(ns[0]).toBe(1);
    expect(Math.max(...ns)).toBe(PRACTICE_STEPS);
    for (const s of order) expect(PRACTICE_TEXT[s].text).not.toMatch(/[–—]/);
  });

  it("the taps the steps ask for are legal on a real match", () => {
    let m = asPractice(fresh());
    m = E.addBall(m, { runs: 4 });
    m = E.addBall(m, { runs: 0, extra: "wd" });
    m = E.addBall(m, { runs: 0, wicket: { kind: "bowled", out: "s", outId: "A1", newId: "A3" } });
    expect(E.replay(m, 0).wickets).toBe(1);
    m = E.undo(m).match;
    const st = E.replay(m, 0);
    expect([st.runs, st.wickets, st.legal]).toEqual([5, 0, 1]);
    expect(m.status).toBe("live");
  });
});

describe("practice match never counts", () => {
  const played = (): Match => {
    let m = asPractice(fresh());
    m = E.addBall(m, { runs: 6 });
    return E.addBall(m, { runs: 0, wicket: { kind: "bowled", out: "s", outId: "A1", newId: "A3" } });
  };

  it("is flagged as practice and as a demo", () => {
    const m = asPractice(fresh());
    expect(m.practice).toBe(true);
    expect(m.demo).toBe(true);
  });

  it("stays out of stats, Home totals, name suggestions and the kitty's match list", () => {
    const ms = [played()];
    expect(realMatches(ms)).toEqual([]);
    expect(matchTotals(ms)).toMatchObject({ runs: 0, sixes: 0, wickets: 0 });
    expect(leaders(ms, "limited")).toEqual([]);
    expect(playerPool(ms, [])).toEqual([]);
    expect(pickableMatches(ms)).toEqual([]);
  });

  it("dropPractice removes only practice matches and keeps the array when there are none", () => {
    const real = fresh(), demo: Match = { ...fresh(), id: "demo", demo: true };
    const none = [real, demo];
    expect(dropPractice(none)).toBe(none);
    expect(dropPractice([played(), real, demo])).toEqual([real, demo]);
  });
});
