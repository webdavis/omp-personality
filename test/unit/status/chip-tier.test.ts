import { expect, test } from "bun:test";
import { chipTextOf, tierThatFits } from "../../../src/status/chip-tier.ts";

test.each([
  ["whole label with reply length", "personality: terse · 42w"],
  ["whole label", "personality: terse"],
  ["short label", "p: terse"],
  ["initial", "p: t"],
] as const)("names the personality with the %s", (tier, text) => {
  expect(chipTextOf("terse", tier, 42)).toBe(text);
});

test("names the personality with the whole label in the richest tier while no reply has a length yet", () => {
  expect(chipTextOf("terse", "whole label with reply length", undefined)).toBe("personality: terse");
});

test.each([
  [[true, true, true, true], "whole label with reply length"],
  [[false, true, true, true], "whole label"],
  [[false, false, true, true], "short label"],
  [[false, false, false, true], "initial"],
  [[false, false, false, false], "initial"],
] as const)("picks the richest tier that fits: %p gives the %s", (fits, tier) => {
  expect(tierThatFits(fits)).toBe(tier);
});

test.each(["whole label with reply length", "whole label", "short label", "initial"] as const)(
  "names only the reply length in the %s while no personality is in use",
  (tier) => {
    expect(chipTextOf(undefined, tier, 42)).toBe("42w");
  },
);
