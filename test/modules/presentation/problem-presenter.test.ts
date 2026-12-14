import { expect, test } from "bun:test";
import { ProblemPresenter } from "../../../src/modules/presentation/problem-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("warns that the personality cannot apply when omp's instructions have no personality part", () => {
  const { sut, view } = makeSUT();

  sut.report({ kind: "no personality part", name: "terse" });

  expect(view.messages).toEqual([
    {
      warn: "omp-personality: omp's prompt has no personality to swap, so terse cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default",
    },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new ProblemPresenter(view);
  trackForMemoryLeaks(sut, "ProblemPresenter");
  return { sut, view };
}
