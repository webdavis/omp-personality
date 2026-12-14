import { expect, test } from "bun:test";
import { OmpDocumentView } from "../../../src/omp-ui/omp-document-view.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("shows a Markdown document in omp's chat, kept out of the model's context", () => {
  const omp = new OmpFake();
  const sut = new OmpDocumentView(omp as never);
  trackForMemoryLeaks(sut, "OmpDocumentView");

  sut.show("# terse\n\nShort replies.");

  expect(omp.sent).toEqual([
    { customType: "omp-personality", content: "# terse\n\nShort replies.", display: true, excludeFromContext: true },
  ]);
});
