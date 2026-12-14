import { expect, test } from "bun:test";
import { CompositePersonalityScope } from "../../../src/modules/selection/composite-personality-scope.ts";
import type { ScopeAnswer } from "../../../src/modules/selection/scope-answer.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalityScopeStub } from "../helpers/personality-scope-stub.ts";

test("answers the name of the first scope that answers one", async () => {
  const { sut } = makeSUT([undefined, { name: "terse" }, { name: "friendly" }]);

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "terse" });
});

test("answers off when the first scope that answers is off", async () => {
  const { sut } = makeSUT([undefined, "off", { name: "friendly" }]);

  const answer = await sut.answer();

  expect(answer).toBe("off");
});

function makeSUT(answers: ScopeAnswer[]) {
  const sut = new CompositePersonalityScope(answers.map((answer) => new PersonalityScopeStub(answer)));
  trackForMemoryLeaks(sut, "CompositePersonalityScope");
  return { sut };
}
