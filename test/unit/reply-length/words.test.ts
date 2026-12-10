import { expect, test } from "bun:test";
import { wordsIn } from "../../../src/reply-length/words.ts";

test.each([
  ["", 0],
  ["Renamed the file.", 3],
  ["  Renamed\nthe\tfile.  ", 3],
])("counts the words of a reply: %p has %p", (reply, words) => {
  expect(wordsIn(reply)).toBe(words);
});
