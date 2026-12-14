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

test("reaches no model omp cannot authenticate with, telling why", async () => {
  const { sut, omp, context, completer } = makeSUT();
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  omp.auth = { ok: false, error: 'No API key found for "anthropic"' };
  context.update(omp.context() as never);

  expect(await sut.connect()).toEqual({
    problem: "no auth",
    model: "anthropic/claude-opus-4-5",
    reason: 'No API key found for "anthropic"',
  });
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
