import { expect, test } from "bun:test";
import { ReplyLengthMeter } from "../../../src/modules/reply-length/reply-length-meter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test.each([
  ["Renamed the file.", 3],
  ["  Renamed\nthe\tfile.  ", 3],
  ["", 0],
])("measures a reply by its words: %p has %p", (reply, words) => {
  const sut = makeSUT();

  sut.count(reply);

  expect(sut.average(5)).toBe(words);
});

test("averages the words of the replies, rounded to a whole word", () => {
  const sut = makeSUT();

  sut.count("Renamed it.");
  sut.count("Renamed notes.md to todo.md here.");

  expect(sut.average(5)).toBe(4);
});

function makeSUT() {
  const sut = new ReplyLengthMeter();
  trackForMemoryLeaks(sut, "ReplyLengthMeter");
  return sut;
}
