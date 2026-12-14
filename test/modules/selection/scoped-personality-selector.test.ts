import { expect, test } from "bun:test";
import type { Personality } from "../../../src/modules/personality/personality.ts";
import { ScopedPersonalitySelector } from "../../../src/modules/selection/scoped-personality-selector.ts";
import type { ScopeAnswer } from "../../../src/modules/selection/scope-answer.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalityScopeStub } from "../helpers/personality-scope-stub.ts";
import { PersonalityStoreStub } from "../helpers/personality-store-stub.ts";

const TERSE: Personality = { name: "terse", instructions: "Short replies.", reminder: "Keep it short." };

test("selects the personality the store holds under the name the scope answers", async () => {
  const { sut } = makeSUT({ name: "terse" }, [TERSE]);

  const selected = await sut.select();

  expect(selected).toEqual(TERSE);
});

test("selects nothing, leaving omp's own personality, when the scope answers nothing", async () => {
  const { sut } = makeSUT(undefined, [TERSE]);

  const selected = await sut.select();

  expect(selected).toBeUndefined();
});

function makeSUT(answer: ScopeAnswer, personalities: readonly Personality[]) {
  const sut = new ScopedPersonalitySelector(new PersonalityScopeStub(answer), new PersonalityStoreStub(personalities));
  trackForMemoryLeaks(sut, "ScopedPersonalitySelector");
  return { sut };
}
