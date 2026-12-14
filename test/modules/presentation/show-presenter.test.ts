import { expect, test } from "bun:test";
import { ShowPresenter } from "../../../src/presentation/show-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { DocumentViewSpy } from "../helpers/document-view-spy.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("shows the personality in use as a document: its name, its file, then its instructions as written", () => {
  const { sut, documents, view } = makeSUT();

  sut.inUse({ name: "terse", path: "/user/terse.md", instructions: "Short replies.\n\n# Tone\n- Plain." });

  expect(documents.documents).toEqual([
    "# terse\n\nIn use, from `/user/terse.md`.\n\nShort replies.\n\n# Tone\n- Plain.",
  ]);
  expect(view.messages).toEqual([]);
});

test("shows the personality in use without a file line when its file is not known", () => {
  const { sut, documents } = makeSUT();

  sut.inUse({ name: "terse", path: undefined, instructions: "Short replies." });

  expect(documents.documents).toEqual(["# terse\n\nIn use.\n\nShort replies."]);
});

test("shows that omp's own personality is in use when none is selected", () => {
  const { sut, view, documents } = makeSUT();

  sut.ompsOwn();

  expect(view.messages).toEqual([{ info: "omp-personality: omp's own personality is in use." }]);
  expect(documents.documents).toEqual([]);
});

test("shows the reminder, labelled, before the instructions", () => {
  const { sut, documents } = makeSUT();

  sut.inUse({ name: "terse", path: undefined, reminder: "Keep it short.", instructions: "Short replies." });

  expect(documents.documents).toEqual(["# terse\n\nIn use.\n\n**Reminder:** Keep it short.\n\nShort replies."]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const documents = new DocumentViewSpy();
  const sut = new ShowPresenter(view, documents);
  trackForMemoryLeaks(sut, "ShowPresenter");
  return { sut, view, documents };
}
