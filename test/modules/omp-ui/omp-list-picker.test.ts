import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpListPicker } from "../../../src/modules/omp-ui/omp-list-picker.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

const MENU = {
  title: "choose one",
  rows: [
    { label: "terse", description: "Pragmatic", pick: { choose: "terse" } },
    { label: "omp's own personality", description: "turn the personality off", pick: { off: true as const } },
  ],
  start: 1,
};

test("lists the rows in omp's selector and gives back the pick of the row chosen", async () => {
  const { sut, omp } = makeSUT();
  omp.picked = "omp's own personality";

  const picked = await sut.pick(MENU);

  expect(picked).toEqual({ off: true });
  expect(omp.selects).toEqual([
    {
      title: "choose one",
      options: [
        { label: "terse", description: "Pragmatic" },
        { label: "omp's own personality", description: "turn the personality off" },
      ],
      dialog: { initialIndex: 1 },
    },
  ]);
});

test("gives back cancelled when the selector is closed without a choice", async () => {
  const { sut } = makeSUT();

  const picked = await sut.pick(MENU);

  expect(picked).toBe("cancelled");
});

test("gives back no screen, opening nothing, when omp has no screen", async () => {
  const omp = new OmpFake();
  omp.hasUI = false;
  const context = new OmpContext();
  context.update(omp.context() as never);

  const picked = await new OmpListPicker(context).pick(MENU);

  expect([picked, omp.selects]).toEqual(["no screen", []]);
});

test("puts the selector's cursor on the row the menu starts on", async () => {
  const { sut, omp } = makeSUT();

  await sut.pick(MENU);

  expect(omp.selects.map(({ dialog }) => dialog)).toEqual([{ initialIndex: 1 }]);
});

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const sut = new OmpListPicker(context);
  trackForMemoryLeaks(sut, "OmpListPicker");
  return { sut, omp, context };
}
