import { expect, test } from "bun:test";
import { averageOf, withReply } from "../../../src/reply-length/reply-lengths.ts";

test.each([
  [[], undefined],
  [[42], 42],
  [[10, 11], 11],
  [[10, 11, 11], 11],
  [[10, 10, 11], 10],
])("averages the reply lengths to the nearest word: %p gives %p", (lengths, average) => {
  expect(averageOf(lengths)).toBe(average);
});

test.each([
  [[], 3, 2, [3]],
  [[1, 2], 3, 5, [1, 2, 3]],
  [[1, 2, 3, 4, 5], 6, 5, [2, 3, 4, 5, 6]],
  [[1, 2, 3, 4, 5], 6, 2, [5, 6]],
])("keeps only the last replies the average covers: %p plus %p over %p gives %p", (lengths, words, over, kept) => {
  expect(withReply(lengths, words, over)).toEqual(kept);
});
