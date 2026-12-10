import { expect, test } from "bun:test";
import { OmpNotices } from "../../../src/notices/omp-notices.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../../helpers/ui-spy.ts";

test("shows information as an omp info notice", () => {
  const { sut, ui } = makeSUT();

  sut.info("omp-personality: terse applies from your next message.");

  expect(ui.messages).toEqual([{ notify: ["omp-personality: terse applies from your next message.", "info"] }]);
});

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpNotices(() => ui);
  trackForMemoryLeaks(sut, "OmpNotices");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
