import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpConfirm } from "../../../src/modules/omp-ui/omp-confirm.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("asks the question in omp's confirmation dialog and gives back the answer", async () => {
  const { sut, omp } = makeSUT();
  omp.confirms = true;

  const answer = await sut.ask({ title: "create pirate?", message: "Create it?" });

  expect([answer, omp.questions]).toEqual([true, [{ title: "create pirate?", message: "Create it?" }]]);
});

function makeSUT(omp = new OmpFake()) {
  const context = new OmpContext();
  context.update(omp.context() as never);
  const sut = new OmpConfirm(context);
  trackForMemoryLeaks(sut, "OmpConfirm");
  return { sut, omp };
}
