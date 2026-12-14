import { expect, test } from "bun:test";
import { EvalPresenter } from "../../../src/presentation/eval-presenter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { DocumentViewSpy } from "../helpers/document-view-spy.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("reports the eval as a document: the model, the review, a table of the replies and the averages", () => {
  const { sut, documents } = makeSUT();

  sut.report({
    name: "terse",
    model: "anthropic/claude-opus-4-5",
    review: { reminder: true, instructionWords: 120, findings: "- Line 3 is vague." },
    replies: [
      { prompt: "What is a closure?", words: 30, score: 4, reason: "Short | plain." },
      { prompt: "How do I rename a branch?", words: 11, score: 5, reason: "Exactly right." },
    ],
    stopped: undefined,
  });

  expect(documents.documents).toEqual([
    [
      "# Eval: terse",
      "Model: `anthropic/claude-opus-4-5`.",
      "## Review",
      "Reminder: present. Instructions: 120 words.",
      "- Line 3 is vague.",
      "## Replies",
      [
        "| Prompt | Words | Score | Reason |",
        "| --- | --- | --- | --- |",
        "| What is a closure? | 30 | 4 | Short \\| plain. |",
        "| How do I rename a branch? | 11 | 5 | Exactly right. |",
      ].join("\n"),
      "Average: 21 words, score 4.5 of 5.",
    ].join("\n\n"),
  ]);
});

test("reports an eval that stopped early with the parts that finished, and why it stopped", () => {
  const { sut, documents } = makeSUT();

  sut.report({
    name: "terse",
    model: "anthropic/claude-opus-4-5",
    review: undefined,
    replies: [],
    stopped: "cancelled",
  });

  expect(documents.documents).toEqual([
    [
      "# Eval: terse",
      "Model: `anthropic/claude-opus-4-5`.",
      "Stopped early: cancelled. Only the parts that finished are here.",
      "## Review",
      "The review did not finish.",
    ].join("\n\n"),
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const documents = new DocumentViewSpy();
  const sut = new EvalPresenter(view, documents);
  trackForMemoryLeaks(sut, "EvalPresenter");
  return { sut, view, documents };
}
