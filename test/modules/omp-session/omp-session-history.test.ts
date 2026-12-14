import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpSessionHistory } from "../../../src/modules/omp-session/omp-session-history.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("gives back the latest choice it recorded on the session's branch", () => {
  const { sut, omp } = makeSUT();

  sut.record({ name: "friendly" });
  sut.record({ name: "terse" });

  expect([sut.latest(), omp.entries.map(({ customType }) => customType)]).toEqual([
    { name: "terse" },
    ["omp-personality", "omp-personality"],
  ]);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const sut = new OmpSessionHistory(context, omp as never);
  trackForMemoryLeaks(sut, "OmpSessionHistory");
  return { sut, omp };
}
