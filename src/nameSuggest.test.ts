import { describe, expect, it } from "vitest";
import { suggestNames, typedName, withoutTypedName } from "./nameSuggest";

describe("name suggestions", () => {
  const known = ["Krishna", "Krish Patel", "Akrish", "Rahul"];

  it("puts names that start with the typed text first", () => {
    expect(suggestNames(known, "kri")).toEqual(["Krishna", "Krish Patel", "Akrish"]);
  });

  it("suggests nothing for empty text or no match", () => {
    expect(suggestNames(known, "  ")).toEqual([]);
    expect(suggestNames(known, "zz")).toEqual([]);
  });

  it("keeps an exact match so the saved player can be picked", () => {
    expect(suggestNames(known, "rahul")).toEqual(["Rahul"]);
  });

  it("caps the list", () => {
    expect(suggestNames(["a1", "a2", "a3"], "a", 2)).toEqual(["a1", "a2"]);
  });

  it("reads and clears only the name being typed", () => {
    expect(typedName("Amit, Kri")).toBe("Kri");
    expect(withoutTypedName("Amit, Kri")).toBe("Amit, ");
    expect(withoutTypedName("Kri")).toBe("");
  });
});
