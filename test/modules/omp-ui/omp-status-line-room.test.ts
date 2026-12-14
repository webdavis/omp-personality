import { expect, test } from "bun:test";
import type { OfferedChips } from "../../../src/modules/omp-ui/offered-chips.ts";
import { OmpStatusLineRoom } from "../../../src/modules/omp-ui/omp-status-line-room.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { AfterPaintQueue } from "../helpers/after-paint-queue.ts";
import { aPaintContext, aSegment, aStatusLine, StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";

const A_BRANCH = aSegment("omp.status.git", "feat/a-branch-name");

test("reports which offered chips fit beside the other segments once omp has drawn its status line", () => {
  const { painters, reports, afterPaint } = makeSUT({ shown: "p: terse", chips: ["x".repeat(20), "x".repeat(10)] });

  painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]), aPaintContext(30));
  afterPaint.runAll();

  expect(reports).toEqual([[false, true]]);
});

test("draws the status line as omp does", () => {
  const { painters } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });

  const drawn = painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]), aPaintContext(30));

  expect(drawn).toEqual({ rows: ["feat/a-branch-name p: terse"] });
});

test("reports after omp has drawn, never while it draws", () => {
  const { painters, reports } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });

  painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]), aPaintContext(30));

  expect(reports).toEqual([]);
});

test("reports nothing while omp's status line has no status segment", () => {
  const { painters, reports, afterPaint } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });

  painters.draw(aStatusLine([A_BRANCH]), aPaintContext(30));
  afterPaint.runAll();

  expect(reports).toEqual([]);
});

test("reports nothing until it has been offered a chip", () => {
  const { painters, reports, afterPaint } = makeSUT(undefined);

  painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "ctx 5%")]), aPaintContext(30));
  afterPaint.runAll();

  expect(reports).toEqual([]);
});

test("reports again only when what fits changes", () => {
  const { painters, reports, afterPaint } = makeSUT({ shown: "p: terse", chips: ["x".repeat(20), "x".repeat(10)] });
  const statusLine = aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]);

  painters.draw(statusLine, aPaintContext(30));
  painters.draw(statusLine, aPaintContext(31));
  painters.draw(statusLine, aPaintContext(40));
  afterPaint.runAll();

  expect(reports).toEqual([
    [false, true],
    [true, true],
  ]);
});

test("puts omp's own status line painter back when it stops watching", () => {
  const { sut, painters, ompsPainter } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });

  sut.stopWatching();

  expect(painters.painterFor(aStatusLine([]))).toBe(ompsPainter);
});

test("leaves the painter of a room that watches later in place when it stops watching", () => {
  const { sut, painters } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });
  new OmpStatusLineRoom(painters, new AfterPaintQueue()).watch(
    () => undefined,
    () => {},
  );
  const laterPainter = painters.painterFor(aStatusLine([]));

  sut.stopWatching();

  expect(painters.painterFor(aStatusLine([]))).toBe(laterPainter);
});

function makeSUT(offered: OfferedChips | undefined) {
  const painters = new StatusLinePaintersFake();
  const ompsPainter = painters.painterFor(aStatusLine([]));
  const afterPaint = new AfterPaintQueue();
  const sut = new OmpStatusLineRoom(painters, afterPaint);
  const reports: (readonly boolean[])[] = [];
  sut.watch(
    () => offered,
    (fits) => reports.push(fits),
  );
  trackForMemoryLeaks(sut, "OmpStatusLineRoom");
  trackForMemoryLeaks(painters, "StatusLinePaintersFake");
  return { sut, painters, ompsPainter, reports, afterPaint };
}
