import { expect, test } from "bun:test";
import { OmpNotices } from "../../../src/notices/omp-notices.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("shows information as an omp info notice", () => {
  const { sut, ui } = makeSUT();

  sut.info({ kind: "applies", name: "terse" });

  expect(ui.messages).toEqual([{ notify: ["omp-personality: terse applies from your next message.", "info"] }]);
});

test("shows a warning as an omp warning notice", () => {
  const { sut, ui } = makeSUT();

  sut.warn({ kind: "nothing to turn on" });

  expect(ui.messages).toEqual([
    { notify: ["omp-personality: no personality was on before, so nothing changes.", "warning"] },
  ]);
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpNotices(() => ui);
  trackForMemoryLeaks(sut, "OmpNotices");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
