import { expect, test } from "bun:test";
import { OmpPicker } from "../../../src/command/omp-picker.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("picks with omp's selector, which shows each option's description, and gives back the picked option's value", async () => {
  const { sut, ui } = makeSUT();

  const picked = await sut.pick("Choose", [
    { label: "terse", description: "Short replies", value: 1 },
    { label: "off", value: 2 },
  ]);

  expect(picked).toBe(1);
  expect(ui.messages).toEqual([
    {
      select: [
        "Choose",
        [
          { label: "terse", description: "Short replies" },
          { label: "off", description: undefined },
        ],
      ],
    },
  ]);
});

test("gives back nothing when the selector closes without a pick", async () => {
  const { sut, ui } = makeSUT();
  ui.selected = undefined;

  const picked = await sut.pick("Choose", [{ label: "terse", value: 1 }]);

  expect(picked).toBeUndefined();
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpPicker(() => ui);
  trackForMemoryLeaks(sut, "OmpPicker");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
