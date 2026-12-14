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
      { label: "omp's own personality (in use)", description: "turn the personality off", pick: { off: true } },
    ],
    start: 3,
  });
});

test("marks the personality in use", () => {
  const sut = makeSUT();

  const menu = sut.menuOf(
    [
      { name: "friendly", description: undefined, place: "user" },
      { name: "terse", description: undefined, place: "user" },
    ],
    "terse",
  );

  expect(menu.rows.map(({ label }) => label)).toEqual(["friendly", "terse (in use)", "omp's own personality"]);
});

test("marks omp's own personality while no personality is in use", () => {
  const sut = makeSUT();

  const menu = sut.menuOf([{ name: "terse", description: undefined, place: "user" }], undefined);

  expect(menu.rows.map(({ label }) => label)).toEqual(["terse", "omp's own personality (in use)"]);
});

test("starts the picker on the row in use", () => {
  const sut = makeSUT();
  const entries = [
    { name: "friendly", description: undefined, place: "user" as const },
    { name: "terse", description: undefined, place: "user" as const },
  ];

  const starts = [sut.menuOf(entries, "terse").start, sut.menuOf(entries, undefined).start];

  expect(starts).toEqual([1, 2]);
});

function makeSUT() {
  const sut = new PickerRowsPresenter();
  trackForMemoryLeaks(sut, "PickerRowsPresenter");
  return sut;
}
