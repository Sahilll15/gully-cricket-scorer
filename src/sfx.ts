import type { BallInput } from "./engine/types";

export type Sfx = "bat" | "wicket";

/**
 * The sound for a ball, or null. Off unless switched on, and silent while the voice-scoring mic listens,
 * so the app never hears itself. A bat sound is for a clean four or six off the bat only.
 */
export function ballSfx(input: BallInput, out: boolean, opts: { on: boolean; mic: boolean }): Sfx | null {
  if (!opts.on || opts.mic) return null;
  if (out || input.wicket) return "wicket";
  if (!input.extra && !input.wall && (input.runs === 4 || input.runs === 6)) return "bat";
  return null;
}
