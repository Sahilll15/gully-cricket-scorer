import * as E from "@shared/engine/engine";
import { BASE_RULES } from "@shared/presets";
import type { Match, Team } from "@shared/engine/types";
import { asPractice, dropPractice } from "@shared/practice";
import { EV } from "@shared/events";
import { useStore } from "./store";
import { track } from "./track";

const team = (name: string, names: string[]): Team => ({ name, players: names.map((n, i) => ({ id: `${name[5]}${i + 1}`, name: n })) });

/** A short 2-over practice match, ready at ball one. Flagged demo so it never reaches stats or name suggestions. */
export function demoMatch(): Match {
  const m: Match = { ...E.newMatch([team("Demo Titans", ["Aarav", "Vihaan", "Kabir", "Ishaan"]), team("Demo Kings", ["Rohan", "Arjun", "Dev", "Yash"])], { ...BASE_RULES, overs: 2 }), demo: true };
  return E.startInnings(m, "T1", "T2", "K1");
}

/** Opens the guided first over on a fresh throwaway match. Live deletes it when the screen closes. */
export function startPractice() {
  const s = useStore.getState(), m = asPractice(demoMatch());
  useStore.setState({ matches: dropPractice(s.matches) });
  track(EV.practice_start);
  s.add(m);
  s.go("live", m.id);
}

/** Ends practice: back to Home, then on to match setup when asked. The match itself goes when Live unmounts. */
export function endPractice(startReal: boolean) {
  const { go } = useStore.getState();
  go("home");
  if (startReal) setTimeout(() => go("setup"), 60);
}
