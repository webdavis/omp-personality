import { expect, test } from "bun:test";
import { chipTextOf } from "../../../src/status/chip-tier.ts";

test.each([
  ["whole label", "personality: terse"],
  ["short label", "p: terse"],
  ["initial", "p: t"],
] as const)("names the personality with the %s", (tier, text) => {
  expect(chipTextOf("terse", tier)).toBe(text);
});
