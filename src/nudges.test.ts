import { describe, expect, it } from "vitest";
import { DAY_MS, feedbackMailto, parseStamp, pickLiveTip, showBackupPromo, snoozeOver, type LiveTip } from "./nudges";

const now = Date.UTC(2026, 10, 26);

describe("snoozeOver", () => {
  it("is over when never dismissed", () => expect(snoozeOver(null, now)).toBe(true));
  it("holds for 14 days after a dismissal", () => {
    expect(snoozeOver(now - 13 * DAY_MS, now)).toBe(false);
    expect(snoozeOver(now - 14 * DAY_MS + 1, now)).toBe(false);
  });
  it("ends at 14 days", () => expect(snoozeOver(now - 14 * DAY_MS, now)).toBe(true));
  it("ends when the clock went backwards", () => expect(snoozeOver(now + DAY_MS, now)).toBe(true));
});

describe("parseStamp", () => {
  it("reads a stored number", () => expect(parseStamp(String(now))).toBe(now));
  it("treats junk as never", () => {
    expect(parseStamp(null)).toBeNull();
    expect(parseStamp("abc")).toBeNull();
    expect(parseStamp("0")).toBeNull();
  });
});

describe("showBackupPromo", () => {
  const base = { supported: true, signedIn: false, matches: 2, dismissedAt: null, now };
  it("shows for a signed-out phone with two matches", () => expect(showBackupPromo(base)).toBe(true));
  it("hides with fewer than two matches", () => expect(showBackupPromo({ ...base, matches: 1 })).toBe(false));
  it("hides when signed in", () => expect(showBackupPromo({ ...base, signedIn: true })).toBe(false));
  it("hides without accounts", () => expect(showBackupPromo({ ...base, supported: false })).toBe(false));
  it("hides while snoozed and comes back after", () => {
    expect(showBackupPromo({ ...base, dismissedAt: now - DAY_MS })).toBe(false);
    expect(showBackupPromo({ ...base, dismissedAt: now - 15 * DAY_MS })).toBe(true);
  });
});

describe("pickLiveTip", () => {
  const none = new Set<LiveTip>();
  const ctx = { legal: 1, ballsThisOver: 1, canChangeOvers: true };
  it("waits for the first legal ball", () => expect(pickLiveTip(none, { ...ctx, legal: 0 })).toBeNull());
  it("starts with undo", () => expect(pickLiveTip(none, ctx)).toBe("undo"));
  it("shows fix-a-ball once there are balls to tap", () => {
    expect(pickLiveTip(new Set(["undo"]), ctx)).toBeNull();
    expect(pickLiveTip(new Set(["undo"]), { ...ctx, ballsThisOver: 2 })).toBe("fixBall");
  });
  it("shows overs after the first over, only when overs can change", () => {
    const seen = new Set<LiveTip>(["undo", "fixBall"]);
    expect(pickLiveTip(seen, { ...ctx, legal: 5 })).toBeNull();
    expect(pickLiveTip(seen, { ...ctx, legal: 6 })).toBe("overs");
    expect(pickLiveTip(seen, { ...ctx, legal: 6, canChangeOvers: false })).toBeNull();
  });
  it("is done when all are seen", () => expect(pickLiveTip(new Set(["undo", "fixBall", "overs"]), { ...ctx, legal: 20, ballsThisOver: 3 })).toBeNull());
});

describe("feedbackMailto", () => {
  it("encodes subject and version", () => {
    const url = feedbackMailto("App version 1.0.10 (android)");
    expect(url.startsWith("mailto:chalkesahil1015@gmail.com?subject=Gully%20Scorer%20feedback&body=")).toBe(true);
    expect(decodeURIComponent(url.split("body=")[1])).toContain("App version 1.0.10 (android)");
  });
});
