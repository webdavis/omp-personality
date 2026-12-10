import { expect, test } from "bun:test";
import { OmpStatusLineRoom } from "../../../src/status/omp-status-line-room.ts";
import type { OfferedChips } from "../../../src/status/room.ts";
import {
  aPaintContext,
  aSegment,
  aStatusLine,
  StatusLinePaintersFake,
} from "../../helpers/status-line-painters-fake.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const A_BRANCH = aSegment("omp.status.git", "feat/a-branch-name");

test("reports which offered chips fit beside the other segments once omp has drawn its status line", () => {
  const { painters, reports, runAfterPaint } = makeSUT({ shown: "p: terse", chips: ["x".repeat(20), "x".repeat(10)] });

  painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]), aPaintContext(30));
  runAfterPaint();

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
  const { painters, reports, runAfterPaint } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });

  painters.draw(aStatusLine([A_BRANCH]), aPaintContext(30));
  runAfterPaint();

  expect(reports).toEqual([]);
});

test("reports nothing until it has been offered a chip", () => {
  const { painters, reports, runAfterPaint } = makeSUT(undefined);

  painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "ctx 5%")]), aPaintContext(30));
  runAfterPaint();

  expect(reports).toEqual([]);
});

test("reports again only when what fits changes", () => {
  const { painters, reports, runAfterPaint } = makeSUT({ shown: "p: terse", chips: ["x".repeat(20), "x".repeat(10)] });
  const statusLine = aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]);

  painters.draw(statusLine, aPaintContext(30));
  painters.draw(statusLine, aPaintContext(31));
  painters.draw(statusLine, aPaintContext(40));
  runAfterPaint();

  expect(reports).toEqual([
    [false, true],
    [true, true],
  ]);
});

function makeSUT(offered: OfferedChips | undefined) {
  const painters = new StatusLinePaintersFake();
  const pending: (() => void)[] = [];
  const sut = new OmpStatusLineRoom(painters, (task) => pending.push(task));
  const reports: (readonly boolean[])[] = [];
  sut.watch(
    () => offered,
    (fits) => reports.push(fits),
  );
  const runAfterPaint = () => pending.splice(0).forEach((task) => task());
  trackForMemoryLeaks(sut, "OmpStatusLineRoom");
  trackForMemoryLeaks(painters, "StatusLinePaintersFake");
  return { painters, reports, runAfterPaint };
}
