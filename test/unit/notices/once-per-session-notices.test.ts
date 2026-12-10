import { expect, test } from "bun:test";
import { OncePerSessionNotices } from "../../../src/notices/once-per-session-notices.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("passes each warning on once in a session", () => {
  const { sut, notices } = makeSUT();

  sut.warn({ kind: "unknown colour", colour: "teal" });
  sut.warn({ kind: "invalid setting", setting: "showStatus", from: "omp's plugin settings", expected: "boolean" });
  sut.warn({ kind: "unknown colour", colour: "teal" });

  expect(notices.messages).toEqual([
    { warn: { kind: "unknown colour", colour: "teal" } },
    { warn: { kind: "invalid setting", setting: "showStatus", from: "omp's plugin settings", expected: "boolean" } },
  ]);
});

test("passes a warning on again once a new session starts", () => {
  const { sut, notices } = makeSUT();
  sut.startSession("first");
  sut.warn({ kind: "unknown colour", colour: "teal" });

  sut.startSession("second");
  sut.warn({ kind: "unknown colour", colour: "teal" });

  expect(notices.messages).toEqual([
    { warn: { kind: "unknown colour", colour: "teal" } },
    { warn: { kind: "unknown colour", colour: "teal" } },
  ]);
});

test("keeps a warning to once when the same session starts again", () => {
  const { sut, notices } = makeSUT();
  sut.startSession("first");
  sut.warn({ kind: "unknown colour", colour: "teal" });

  sut.startSession("first");
  sut.warn({ kind: "unknown colour", colour: "teal" });

  expect(notices.messages).toEqual([{ warn: { kind: "unknown colour", colour: "teal" } }]);
});

test("passes every piece of information on", () => {
  const { sut, notices } = makeSUT();

  sut.info({ kind: "applies", name: "terse" });
  sut.info({ kind: "applies", name: "terse" });

  expect(notices.messages).toEqual([
    { info: { kind: "applies", name: "terse" } },
    { info: { kind: "applies", name: "terse" } },
  ]);
});

function makeSUT() {
  const notices = new NoticesSpy();
  const sut = new OncePerSessionNotices(notices);
  trackForMemoryLeaks(sut, "OncePerSessionNotices");
  trackForMemoryLeaks(notices, "NoticesSpy");
  return { sut, notices };
}
