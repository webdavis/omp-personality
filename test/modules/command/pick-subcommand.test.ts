import { expect, test } from "bun:test";
import type { Picked } from "../../../src/modules/command/picker.ts";
import { PickSubcommand } from "../../../src/modules/command/pick-subcommand.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalityListingStub } from "../helpers/personality-listing-stub.ts";
import { PersonalitySelectorStub } from "../helpers/personality-selector-stub.ts";
import { PickerRowsSpy } from "../helpers/picker-rows-spy.ts";
import { PickerStub } from "../helpers/picker-stub.ts";
import { SubcommandSpy } from "../helpers/subcommand-spy.ts";

const TERSE = { name: "terse", description: "Pragmatic", place: "user" as const, path: "/home/terse.md" };
const INPUT = { words: [], scope: undefined, usage: [] };

test("opens the picker on the personalities, the one in use marked, and chooses the picked one for the session", async () => {
  const { sut, rows, picker, choose } = makeSUT({ choose: "terse" });

  await sut.run(INPUT);

  expect(rows.asked).toEqual([[[TERSE], "terse"]]);
  expect(picker.menus).toEqual([{ title: "pick one", rows: [], start: 0 }]);
  expect(choose.inputs).toEqual([{ words: ["terse"], scope: undefined, usage: [] }]);
});

test("turns the personality off when omp's own is picked", async () => {
  const { sut, choose, off } = makeSUT({ off: true });

  await sut.run(INPUT);

  expect([choose.inputs, off.inputs]).toEqual([[], [{ words: [], scope: undefined, usage: [] }]]);
});

test("gives the summary when omp has no screen to open the picker on", async () => {
  const { sut, summary, choose, off } = makeSUT("no screen");

  await sut.run(INPUT);

  expect([summary.inputs, choose.inputs, off.inputs]).toEqual([[INPUT], [], []]);
});

test("changes nothing when the picker is cancelled", async () => {
  const { sut, summary, choose, off } = makeSUT("cancelled");

  await sut.run(INPUT);

  expect([summary.inputs, choose.inputs, off.inputs]).toEqual([[], [], []]);
});

function makeSUT(picked: Picked) {
  const rows = new PickerRowsSpy();
  const picker = new PickerStub(picked);
  const choose = new SubcommandSpy("");
  const off = new SubcommandSpy("off");
  const summary = new SubcommandSpy("");
  const sut = new PickSubcommand(
    new PersonalitySelectorStub({ name: "terse", instructions: "Short replies." }),
    new PersonalityListingStub([TERSE]),
    rows,
    picker,
    choose,
    off,
    summary,
  );
  trackForMemoryLeaks(sut, "PickSubcommand");
  return { sut, rows, picker, choose, off, summary };
}
