import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpMessageView } from "../../../src/modules/omp-ui/omp-message-view.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("shows a warning on omp's screen as a warning", () => {
  const { sut, omp } = makeSUT();

  sut.warn("omp-personality: something is off.");

  expect(omp.notifications).toEqual([{ text: "omp-personality: something is off.", type: "warning" }]);
});

test("shows a piece of information on omp's screen as information", () => {
  const { sut, omp } = makeSUT();

  sut.info("omp-personality: terse is in use.");

  expect(omp.notifications).toEqual([{ text: "omp-personality: terse is in use.", type: "info" }]);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const sut = new OmpMessageView(context);
  trackForMemoryLeaks(sut, "OmpMessageView");
  return { sut, omp };
}
