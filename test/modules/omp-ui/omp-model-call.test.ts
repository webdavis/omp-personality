import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/omp-context/omp-context.ts";
import { OmpModelCall } from "../../../src/omp-ui/omp-model-call.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("reaches no model while omp has none in use", async () => {
  const { sut, completer } = makeSUT();

  expect(await sut.connect()).toEqual({ problem: "no model" });
  expect(completer.calls).toEqual([]);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const completer = new ModelCompleterSpy();
  const sut = new OmpModelCall(context, completer);
  trackForMemoryLeaks(sut, "OmpModelCall");
  return { sut, omp, context, completer };
}
