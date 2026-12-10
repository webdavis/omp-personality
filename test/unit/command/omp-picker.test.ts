import { expect, test } from "bun:test";
import { OmpPicker } from "../../../src/command/omp-picker.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("picks with omp's selector, which shows each option's description", async () => {
  const { sut, ui } = makeSUT();

  const picked = await sut.pick("Choose", [{ label: "terse", description: "Short replies" }, { label: "off" }]);

  expect(picked).toBe("terse");
  expect(ui.messages).toEqual([
    { select: ["Choose", [{ label: "terse", description: "Short replies" }, { label: "off" }]] },
  ]);
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpPicker(() => ui);
  trackForMemoryLeaks(sut, "OmpPicker");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
