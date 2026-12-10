import { expect, test } from "bun:test";
import { averageOf } from "../../../src/reply-length/reply-lengths.ts";

test.each([
  [[], undefined],
  [[42], 42],
  [[10, 11], 11],
  [[10, 11, 11], 11],
  [[10, 10, 11], 10],
])("averages the reply lengths to the nearest word: %p gives %p", (lengths, average) => {
  expect(averageOf(lengths)).toBe(average);
});
