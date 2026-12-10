import { expect, test } from "bun:test";
import { OncePerSessionNotices } from "../../../src/notices/once-per-session-notices.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("passes each warning on once in a session", () => {
  const { sut, notices } = makeSUT();

  sut.warn("omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.");
  sut.warn("omp-personality: showStatus in omp's plugin settings must be true or false, so it is skipped.");
  sut.warn("omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.");

  expect(notices.messages).toEqual([
    { warn: "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent." },
    { warn: "omp-personality: showStatus in omp's plugin settings must be true or false, so it is skipped." },
  ]);
});

test("passes a warning on again once a new session starts", () => {
  const { sut, notices } = makeSUT();
  sut.startSession("first");
  sut.warn("omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.");

  sut.startSession("second");
  sut.warn("omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.");

  expect(notices.messages).toEqual([
    { warn: "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent." },
    { warn: "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent." },
  ]);
});

test("keeps a warning to once when the same session starts again", () => {
  const { sut, notices } = makeSUT();
  sut.startSession("first");
  sut.warn("omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.");

  sut.startSession("first");
  sut.warn("omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.");

  expect(notices.messages).toEqual([
    { warn: "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent." },
  ]);
});

test("passes every piece of information on", () => {
  const { sut, notices } = makeSUT();

  sut.info("omp-personality: terse applies from your next message.");
  sut.info("omp-personality: terse applies from your next message.");

  expect(notices.messages).toEqual([
    { info: "omp-personality: terse applies from your next message." },
    { info: "omp-personality: terse applies from your next message." },
  ]);
});

function makeSUT() {
  const notices = new NoticesSpy();
  const sut = new OncePerSessionNotices(notices);
  trackForMemoryLeaks(sut, "OncePerSessionNotices");
  trackForMemoryLeaks(notices, "NoticesSpy");
  return { sut, notices };
}
