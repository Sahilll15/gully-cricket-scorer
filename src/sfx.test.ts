import { describe, expect, it } from "vitest";
import { ballSfx } from "./sfx";

const on = { on: true, mic: false };

describe("ballSfx", () => {
  it("is silent by default", () => {
    expect(ballSfx({ runs: 4 }, false, { on: false, mic: false })).toBeNull();
    expect(ballSfx({ runs: 0, wicket: { kind: "bowled", out: "s" } }, true, { on: false, mic: false })).toBeNull();
  });
  it("plays the bat on a four and a six", () => {
    expect(ballSfx({ runs: 4 }, false, on)).toBe("bat");
    expect(ballSfx({ runs: 6 }, false, on)).toBe("bat");
  });
  it("plays the wicket on an out, whether picked or given by a rule", () => {
    expect(ballSfx({ runs: 0, wicket: { kind: "bowled", out: "s" } }, false, on)).toBe("wicket");
    expect(ballSfx({ runs: 0 }, true, on)).toBe("wicket");
  });
  it("stays quiet on other balls, extras and wall hits", () => {
    for (const runs of [0, 1, 2, 3, 5]) expect(ballSfx({ runs }, false, on)).toBeNull();
    expect(ballSfx({ runs: 4, extra: "b" }, false, on)).toBeNull();
    expect(ballSfx({ runs: 4, extra: "wd" }, false, on)).toBeNull();
    expect(ballSfx({ runs: 6, wall: "left" as never }, false, on)).toBeNull();
  });
  it("never plays while the voice mic is on", () => {
    expect(ballSfx({ runs: 6 }, false, { on: true, mic: true })).toBeNull();
    expect(ballSfx({ runs: 0 }, true, { on: true, mic: true })).toBeNull();
  });
});
