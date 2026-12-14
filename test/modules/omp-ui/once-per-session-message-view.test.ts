import { expect, test } from "bun:test";
import { OncePerSessionMessageView } from "../../../src/modules/omp-ui/once-per-session-message-view.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("shows each warning once", () => {
  const { sut, view } = makeSUT();

  sut.warn("first warning");
  sut.warn("second warning");
  sut.warn("first warning");

  expect(view.messages).toEqual([{ warn: "first warning" }, { warn: "second warning" }]);
});

test("shows every piece of information, however often it comes", () => {
  const { sut, view } = makeSUT();

  sut.info("terse is in use.");
  sut.info("terse is in use.");

  expect(view.messages).toEqual([{ info: "terse is in use." }, { info: "terse is in use." }]);
});

test("shows a warning again after it is reset for a new session", () => {
  const { sut, view } = makeSUT();

  sut.warn("first warning");
  sut.reset();
  sut.warn("first warning");

  expect(view.messages).toEqual([{ warn: "first warning" }, { warn: "first warning" }]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const sut = new OncePerSessionMessageView(view);
  trackForMemoryLeaks(sut, "OncePerSessionMessageView");
  return { sut, view };
}
