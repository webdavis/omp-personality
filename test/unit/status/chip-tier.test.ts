import { expect, test } from "bun:test";
import { chipTextOf, tierThatFits } from "../../../src/status/chip-tier.ts";

test.each([
  ["whole label", "personality: terse"],
  ["short label", "p: terse"],
  ["initial", "p: t"],
] as const)("names the personality with the %s", (tier, text) => {
  expect(chipTextOf("terse", tier)).toBe(text);
});

test.each([
  [[true, true, true], "whole label"],
  [[false, true, true], "short label"],
  [[false, false, true], "initial"],
  [[false, false, false], "initial"],
] as const)("picks the richest tier that fits: %p gives the %s", (fits, tier) => {
  expect(tierThatFits(fits)).toBe(tier);
});
