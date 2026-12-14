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

test("passes over the entries of other extensions", () => {
  const { sut, omp } = makeSUT();
  omp.appendEntry("omp-personality", { name: "terse" });
  omp.appendEntry("another-extension", { name: "other" });

  const latest = sut.latest();

  expect(latest).toEqual({ name: "terse" });
});

test("passes over a choice that is both off and named, keeping the one before it", () => {
  const { sut, omp } = makeSUT();
  omp.appendEntry("omp-personality", { name: "friendly" });
  omp.appendEntry("omp-personality", { off: true, name: "terse" });

  const latest = sut.latest();

  expect(latest).toEqual({ name: "friendly" });
});

test("passes over a choice it cannot read, keeping the one before it", () => {
  const { sut, omp } = makeSUT();
  omp.appendEntry("omp-personality", { name: "friendly" });
  omp.appendEntry("omp-personality", { name: 5 });
  omp.appendEntry("omp-personality", { off: true, previous: 5 });
  omp.appendEntry("omp-personality", "terse");

  const latest = sut.latest();

  expect(latest).toEqual({ name: "friendly" });
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const sut = new OmpSessionHistory(context, omp as never);
  trackForMemoryLeaks(sut, "OmpSessionHistory");
  return { sut, omp };
}
