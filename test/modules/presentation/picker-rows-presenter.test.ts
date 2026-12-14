import { expect, test } from "bun:test";
import { PickerRowsPresenter } from "../../../src/modules/presentation/picker-rows-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("offers each personality with its description and where it lives, then omp's own", () => {
  const sut = makeSUT();

  const menu = sut.menuOf(
    [
      { name: "friendly", description: undefined, place: "project" },
      { name: "terse", description: "Pragmatic", place: "user" },
      { name: "plain", description: "Plain replies", place: "shipped" },
    ],
    undefined,
  );

  expect(menu).toEqual({
    title: "omp-personality: choose a personality for this session",
    rows: [
      { label: "friendly", description: "in this project", pick: { choose: "friendly" } },
      { label: "terse", description: "Pragmatic · in your personalities", pick: { choose: "terse" } },
      { label: "plain", description: "Plain replies · shipped", pick: { choose: "plain" } },
      { label: "omp's own personality", description: "turn the personality off", pick: { off: true } },
    ],
  });
});

function makeSUT() {
  const sut = new PickerRowsPresenter();
  trackForMemoryLeaks(sut, "PickerRowsPresenter");
  return sut;
}
