import { expect, test } from "bun:test";
import type { Personality } from "../../../src/modules/personality/personality.ts";
import { FoundPersonalityScope } from "../../../src/modules/selection/found-personality-scope.ts";
import type { ScopeAnswer } from "../../../src/modules/selection/scope-answer.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalityScopeStub } from "../helpers/personality-scope-stub.ts";
import { PersonalityStoreStub } from "../helpers/personality-store-stub.ts";

const TERSE: Personality = { name: "terse", instructions: "Short replies." };

test("answers the name the scope answers when the store has it", async () => {
  const { sut } = makeSUT({ name: "terse" });

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "terse" });
});

test("answers nothing when the store has no personality of the name the scope answers", async () => {
  const { sut } = makeSUT({ name: "gone" });

  const answer = await sut.answer();

  expect(answer).toBeUndefined();
});

test("passes off through", async () => {
  const { sut } = makeSUT("off");

  const answer = await sut.answer();

  expect(answer).toBe("off");
});

function makeSUT(answer: ScopeAnswer) {
  const sut = new FoundPersonalityScope(new PersonalityScopeStub(answer), new PersonalityStoreStub([TERSE]));
  trackForMemoryLeaks(sut, "FoundPersonalityScope");
  return { sut };
}
