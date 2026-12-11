import { expect, test } from "bun:test";
import { OmpStatusSurface } from "../../../src/status/omp-status-surface.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("sets the status under the extension's key, in the chip's colour", () => {
  const { sut, ui } = makeSUT();

  sut.show({ text: "personality: terse", color: "success" });

  expect(ui.messages).toEqual([{ setStatus: ["omp-personality", "<success>personality: terse</success>"] }]);
});

test("clears the status", () => {
  const { sut, ui } = makeSUT();

  sut.clear();

  expect(ui.messages).toEqual([{ setStatus: ["omp-personality", undefined] }]);
});

test("knows the colours omp's theme has, and no other", () => {
  const { sut } = makeSUT();

  const known = [sut.knows("success"), sut.knows("teal")];

  expect(known).toEqual([true, false]);
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpStatusSurface(() => ui);
  trackForMemoryLeaks(sut, "OmpStatusSurface");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
