import { expect, test } from "bun:test";
import { wordsIn } from "../../../src/reply-length/words.ts";

test.each([
  ["", 0],
  ["Renamed the file.", 3],
  ["  Renamed\nthe\tfile.  ", 3],
])("counts the words of a reply: %p has %p", (reply, words) => {
  expect(wordsIn(reply)).toBe(words);
});

test.each([
  ["Run this:\n```bash\nbun run verify\n```\nThen commit.", 4],
  ["Run this:\n~~~\nbun run verify\n~~~", 2],
  ["Two:\n```\none two\n```\nand\n````md\n```\nthree\n```\n````\ndone.", 3],
  ["Unclosed:\n```\nbun run verify", 1],
])("leaves fenced code blocks out of the count: %p has %p", (reply, words) => {
  expect(wordsIn(reply)).toBe(words);
});
