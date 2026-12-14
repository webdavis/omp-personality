import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpCurrentModel } from "../../../src/modules/omp-session/omp-current-model.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("gives the model in use as its provider and id", () => {
  const omp = new OmpFake();
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };

  const model = makeSUT(omp).current();

  expect(model).toBe("anthropic/claude-opus-4-5");
});

test("gives nothing while omp has no model in use", () => {
  const model = makeSUT(new OmpFake()).current();

  expect(model).toBeUndefined();
});

function makeSUT(omp: OmpFake) {
  const context = new OmpContext();
  context.update(omp.context() as never);
  const sut = new OmpCurrentModel(context);
  trackForMemoryLeaks(sut, "OmpCurrentModel");
  return sut;
}
