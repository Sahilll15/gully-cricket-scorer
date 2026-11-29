import * as E from "./engine/engine";
import type { Ball, Ev, Match } from "./engine/types";
import { SURFACE_NAME } from "./liveKit";
import { deliveries, hatTricks } from "./records";

// Words the live screen shows or speaks around a ball: undo feedback, milestones, TalkBack lines.

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "FOUR", "SIX", "wide plus 2", "2 leg byes", "dot ball", "wicket". Short enough for a strip. */
export function ballWords(b: Ball): string {
  const ot = b.overthrow ? ` plus ${b.overthrow} overthrow` : "";
  if (b.wicket) return "wicket";
  if (b.wall) return `${SURFACE_NAME[b.wall].toLowerCase()} wall${b.runs ? ` plus ${b.runs}` : ""}${ot}`;
  if (b.extra === "wd") return `wide${b.runs ? ` plus ${b.runs}` : ""}${ot}`;
  if (b.extra === "nb") return `no ball${b.runs ? ` plus ${b.runs}` : ""}${ot}`;
  if (b.extra === "b") return `${plural(b.runs, "bye")}${ot}`;
  if (b.extra === "lb") return `${plural(b.runs, "leg bye")}${ot}`;
  if (!ot && b.runs === 6) return "SIX";
  if (!ot && b.runs === 4) return "FOUR";
  if (!b.runs && !ot) return "dot ball";
  return `${plural(b.runs, "run")}${ot}`;
}

/**
 * What one Undo took back, from the match before it and after it: "Took back: FOUR to Rahul", "Took back: strike swap".
 * `popped` is the event E.undo removed; null when it reopened an innings or a stopped match.
 */
export function undoText(before: Match, after: Match, popped: Ev | null): string {
  const i = before.innings.length - 1;
  if (!popped) {
    if (after.innings.length < before.innings.length) return "Took back: the new innings";
    if (before.status === "done" && after.status !== "done") return "Took back: the end of the match";
    if (before.innings[i]?.closed && !after.innings[i]?.closed) return "Took back: the end of the innings";
    return "Nothing to take back";
  }
  if (popped.t === "swap") {
    const on = after.innings[i] ? E.replay(after, i).striker : null;
    return `Took back: strike swap${on ? `. ${E.playerName(after, on)} on strike` : ""}`;
  }
  if (popped.t === "retire") return "Took back: the retirement";
  if (popped.t === "lost") return "Took back: ball lost";
  if (popped.t === "penalty") return `Took back: ${plural(popped.runs, "penalty run")}`;
  if (popped.t === "rules") return "Took back: the rules change";
  const st = after.innings[i] ? E.replay(after, i) : null;
  if (popped.wicket) {
    const w = popped.wicket, out = w.outId ?? (w.out === "s" ? st?.striker : st?.nonStriker) ?? null;
    return `Took back: wicket${out ? ` of ${E.playerName(after, out)}` : ""}`;
  }
  const words = ballWords(popped), batter = st?.striker && !popped.extra ? E.playerName(after, st.striker) : null;
  return `Took back: ${words}${batter ? ` to ${batter}` : ""}`;
}

export type LiveMilestoneKind = "50" | "100" | "3w" | "5w" | "hatTrick";
export interface LiveMilestone { kind: LiveMilestoneKind; id: string; text: string }

/** Milestones the ball just added reached: a fifty or hundred, a 3 or 5 wicket haul, a hat-trick. */
export function ballMilestones(before: Match, after: Match): LiveMilestone[] {
  const i = before.innings.length - 1;
  if (i < 0 || !after.innings[i] || after.innings[i].events.length <= before.innings[i].events.length) return [];
  const a = E.replay(before, i), b = E.replay(after, i), out: LiveMilestone[] = [];
  const name = (id: string) => E.playerName(after, id);
  for (const [id, s] of b.bat) {
    const was = a.bat.get(id)?.runs ?? 0;
    if (was < 100 && s.runs >= 100) out.push({ kind: "100", id, text: `${name(id)}'s HUNDRED, ${s.runs} off ${s.balls}` });
    else if (was < 50 && s.runs >= 50) out.push({ kind: "50", id, text: `${name(id)}'s FIFTY, ${s.runs} off ${s.balls}` });
  }
  for (const [id, w] of b.bowl) {
    const was = a.bowl.get(id)?.wickets ?? 0;
    if (w.wickets <= was) continue;
    // Replaying every prefix is costly, so only a ball that gave a bowler a wicket checks for a hat-trick.
    const hat = hatTricks(deliveries(after)[i] ?? []).length > hatTricks(deliveries(before)[i] ?? []).length;
    const fig = `${w.wickets} for ${w.runs}`;
    if (hat) out.push({ kind: "hatTrick", id, text: `Hat-trick for ${name(id)}, ${fig}` });
    if (was < 5 && w.wickets >= 5) out.push({ kind: "5w", id, text: `Five wickets for ${name(id)}, ${fig}` });
    else if (!hat && was < 3 && w.wickets >= 3) out.push({ kind: "3w", id, text: `Three wickets for ${name(id)}, ${fig}` });
  }
  return out;
}

/** The score as TalkBack should say it after a ball: "54 for 2, 6.3 overs" or "23 runs, 9 balls" in solo. */
export function scoreSpeech(m: Match): string {
  const i = m.innings.length - 1;
  if (i < 0) return "";
  const st = E.replay(m, i);
  if (m.status === "done") return E.result(m)?.text ?? "Match over";
  if (E.isSolo(m)) return `${E.playerName(m, m.innings[i].striker)} ${plural(st.runs, "run")}, ${plural(st.legal, "ball")}`;
  return `${st.runs} for ${st.wickets}, ${E.oversText(st.legal, st.bpo)} overs`;
}

/** TalkBack label for a ball in the over: "Ball 3, wide plus 1", and how to fix it when it can be. */
export function ballChipLabel(b: Ball, n: number, editable: boolean): string {
  const w = b.wicket ? `wicket${b.extra || b.runs ? `, ${ballWords({ ...b, wicket: undefined })}` : ""}` : ballWords(b);
  return `Ball ${n}, ${w}${editable ? ". Double tap to fix" : ""}`;
}
