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

test("draws the status line as omp does", () => {
  const { painters } = makeSUT({ shown: "p: terse", chips: ["p: terse"] });

  const drawn = painters.draw(aStatusLine([A_BRANCH, aSegment("omp.status.status", "p: terse")]), aPaintContext(30));

  expect(drawn).toEqual({ rows: ["feat/a-branch-name p: terse"] });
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
