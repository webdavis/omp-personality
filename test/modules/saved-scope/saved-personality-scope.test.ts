import { expect, test } from "bun:test";
import { SavedPersonalityScope } from "../../../src/modules/saved-scope/saved-personality-scope.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { SelectionFileStub } from "../helpers/selection-file-stub.ts";

test("answers the name saved in the selection file", async () => {
  const { sut } = makeSUT("terse");

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "terse" });
});

test("answers nothing when no name is saved", async () => {
  const { sut } = makeSUT(undefined);

  const answer = await sut.answer();

  expect(answer).toBeUndefined();
});

test("saves a name set for its scope in the selection file", async () => {
  const { sut, file } = makeSUT(undefined);

  const set = await sut.set("terse");

  expect([set, file.written]).toEqual([true, ["terse"]]);
});

test("clears its scope by removing the selection file, telling what changed", async () => {
  const sut = new SavedPersonalityScope(new SelectionFileStub("terse", "unchanged"));

  const cleared = await sut.clear();

  expect(cleared).toBe("unchanged");
});

function makeSUT(saved: string | undefined) {
  const file = new SelectionFileStub(saved);
  const sut = new SavedPersonalityScope(file);
  trackForMemoryLeaks(sut, "SavedPersonalityScope");
  return { sut, file };
}
