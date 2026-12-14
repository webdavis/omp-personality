import { expect, test } from "bun:test";
import type { ModelClaim } from "../../../src/modules/model-scope/model-claim.ts";
import { ModelPersonalityScope } from "../../../src/modules/model-scope/model-personality-scope.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { CurrentModelStub } from "../helpers/current-model-stub.ts";
import { ModelListsStub } from "../helpers/model-lists-stub.ts";

test("answers the personality that claims the model in use", async () => {
  const sut = makeSUT([{ name: "claude", models: ["anthropic/claude-opus-4-5"] }], "anthropic/claude-opus-4-5");

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "claude" });
});

test("answers the personality whose model glob matches the model in use", async () => {
  const sut = makeSUT([{ name: "claude", models: ["anthropic/claude-*"] }], "anthropic/claude-opus-4-5");

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "claude" });
});

test.each([
  ["anthropic/*-opus-*", "anthropic/claude-opus-4-5", { name: "claude" }],
  ["*a*b*", "ba", undefined],
  ["ab*ba", "aba", undefined],
  ["a**", "a", { name: "claude" }],
])("matches each * of %p in order against any characters: %p", async (glob, model, expected) => {
  const sut = makeSUT([{ name: "claude", models: [glob] }], model);

  const answer = await sut.answer();

  expect(answer).toEqual(expected);
});

test("answers quickly for a glob of many * whose end the model does not match", async () => {
  const sut = makeSUT([{ name: "claude", models: [`${"*a".repeat(12)}*b`] }], "a".repeat(3000));

  const answer = await sut.answer();

  expect(answer).toBeUndefined();
});

test("takes a model glob's characters other than * as they are", async () => {
  const sut = makeSUT([{ name: "gpt", models: ["openai/gpt-5.1"] }], "openai/gpt-501");

  const answer = await sut.answer();

  expect(answer).toBeUndefined();
});

test("matches * across the slash between a model's provider and its id", async () => {
  const sut = makeSUT([{ name: "gpt", models: ["*gpt-5*"] }], "openai/gpt-5.1");

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "gpt" });
});

test("answers nothing while omp has no model in use", async () => {
  const sut = makeSUT([{ name: "any", models: ["*"] }], undefined);

  const answer = await sut.answer();

  expect(answer).toBeUndefined();
});

test("answers the first by name of the personalities that claim the model in use", async () => {
  const sut = makeSUT(
    [
      { name: "sonnet", models: ["anthropic/*"] },
      { name: "claude", models: ["anthropic/claude-*"] },
    ],
    "anthropic/claude-sonnet-4-5",
  );

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "claude" });
});

function makeSUT(claims: ModelClaim[], model: string | undefined) {
  const sut = new ModelPersonalityScope(new ModelListsStub(claims), new CurrentModelStub(model));
  trackForMemoryLeaks(sut, "ModelPersonalityScope");
  return sut;
}
