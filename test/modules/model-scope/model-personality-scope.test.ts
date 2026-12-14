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

function makeSUT(claims: ModelClaim[], model: string | undefined) {
  const sut = new ModelPersonalityScope(new ModelListsStub(claims), new CurrentModelStub(model));
  trackForMemoryLeaks(sut, "ModelPersonalityScope");
  return sut;
}
