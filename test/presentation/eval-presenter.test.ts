import { expect, test } from "bun:test";
import { EvalPresenter } from "../../src/presentation/eval-presenter.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { DocumentViewSpy } from "../helpers/document-view-spy.ts";
import { MessageViewSpy } from "../helpers/message-view-spy.ts";

test("reports the eval as a document: the model, a different judge, the review, a table of the replies, the averages, then each reply in a fold", () => {
  const { sut, documents } = makeSUT();

  sut.report({
    name: "terse",
    model: "anthropic/claude-opus-4-5",
    judge: "openai/gpt-5",
    review: { reminder: true, instructionWords: 120, findings: "- Line 3 is vague." },
    replies: [
      {
        prompt: "What is a closure?",
        reply: "A function that keeps its scope.",
        words: 30,
        score: 4,
        reason: "Short | plain.",
      },
      {
        prompt: "How do I rename a branch?",
        reply: "```sh\ngit branch -m new-name\n```",
        words: 11,
        score: 5,
        reason: "Exactly right.",
      },
    ],
    stopped: undefined,
  });

  expect(documents.documents).toEqual([
    [
      "# Eval: terse",
      "Model: `anthropic/claude-opus-4-5`. Judge: `openai/gpt-5`.",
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
      "<details><summary>What is a closure?</summary>",
      "A function that keeps its scope.",
      "Judge: 4 of 5. Short | plain.",
      "</details>",
      "<details><summary>How do I rename a branch?</summary>",
      "```sh\ngit branch -m new-name\n```",
      "Judge: 5 of 5. Exactly right.",
      "</details>",
    ].join("\n\n"),
  ]);
});

test("reports an eval that stopped early with the parts that finished, and why it stopped", () => {
  const { sut, documents } = makeSUT();

  sut.report({
    name: "terse",
    model: "anthropic/claude-opus-4-5",
    judge: "anthropic/claude-opus-4-5",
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

test("averages only the words when no reply has a score", () => {
  const { sut, documents } = makeSUT();

  sut.report({
    name: "terse",
    model: "anthropic/claude-opus-4-5",
    judge: "anthropic/claude-opus-4-5",
    review: { reminder: false, instructionWords: 120, findings: "No findings." },
    replies: [
      {
        prompt: "What is a closure?",
        reply: "A function that keeps its scope.",
        words: 30,
        score: undefined,
        reason: "",
      },
    ],
    stopped: "cancelled",
  });

  expect(documents.documents[0]).toEndWith(
    "Average: 30 words, no score.\n\n<details><summary>What is a closure?</summary>\n\nA function that keeps its scope.\n\nJudge: no score.\n\n</details>",
  );
});

test("tells how many calls the eval makes to which model before it starts, and how to stop it", () => {
  const { sut, view } = makeSUT();

  sut.starting("terse", "anthropic/claude-opus-4-5", "anthropic/claude-opus-4-5", 5);

  expect(view.messages).toEqual([
    {
      info: "omp-personality: evaluating terse with 11 calls to anthropic/claude-opus-4-5, one at a time. Press Esc to stop.",
    },
  ]);
});

test("tells the calls to the model in use and to a different judge apart before it starts", () => {
  const { sut, view } = makeSUT();

  sut.starting("terse", "anthropic/claude-opus-4-5", "openai/gpt-5", 5);

  expect(view.messages).toEqual([
    {
      info: "omp-personality: evaluating terse with 5 calls to anthropic/claude-opus-4-5, 6 calls to openai/gpt-5, one at a time. Press Esc to stop.",
    },
  ]);
});

test("says one call, not one calls", () => {
  const { sut, view } = makeSUT();

  sut.starting("terse", "anthropic/claude-opus-4-5", "openai/gpt-5", 1);

  expect(view.messages).toEqual([
    {
      info: "omp-personality: evaluating terse with 1 call to anthropic/claude-opus-4-5, 2 calls to openai/gpt-5, one at a time. Press Esc to stop.",
    },
  ]);
});

test("warns that the eval cannot run while omp has no model in use", () => {
  const { sut, view } = makeSUT();

  sut.report({ problem: "no model" });

  expect(view.messages).toEqual([{ warn: "omp-personality: omp has no model in use, so the eval cannot run." }]);
});

test("warns that the eval cannot run when omp cannot reach the model", () => {
  const { sut, view } = makeSUT();

  sut.report({ problem: "no auth", model: "anthropic/claude-opus-4-5", reason: "No API key" });

  expect(view.messages).toEqual([
    { warn: "omp-personality: omp cannot reach anthropic/claude-opus-4-5, so the eval cannot run: No API key" },
  ]);
});

test("warns that there is no personality of that name to evaluate, naming the ones there are", () => {
  const { sut, view } = makeSUT();

  sut.unknown("tersse", ["friendly", "terse"]);

  expect(view.messages).toEqual([
    { warn: 'omp-personality: there is no personality named "tersse" to evaluate. Choose one of: friendly, terse.' },
  ]);
});

test("warns that --limit must be a whole number in range, so the eval does not run", () => {
  const { sut, view } = makeSUT();

  sut.report({ problem: "bad limit", most: 8 });

  expect(view.messages).toEqual([
    { warn: "omp-personality: --limit must be a whole number from 1 to 8, so the eval does not run." },
  ]);
});

test("warns that the eval cannot run when omp's system prompt has no personality part", () => {
  const { sut, view } = makeSUT();

  sut.report({ problem: "no personality part" });

  expect(view.messages).toEqual([
    {
      warn: "omp-personality: omp's system prompt has no # Personality part to swap, so the eval cannot run.",
    },
  ]);
});

test("warns that the eval cannot run when the evalJudgeModel setting names a model omp does not know", () => {
  const { sut, view } = makeSUT();

  sut.report({ problem: "unknown judge", judge: "openai/gpt-9" });

  expect(view.messages).toEqual([
    {
      warn: 'omp-personality: the evalJudgeModel setting names "openai/gpt-9", a model omp does not know, so the eval cannot run. Use provider/id, or remove the setting to judge with the model in use.',
    },
  ]);
});

function makeSUT() {
  const view = new MessageViewSpy();
  const documents = new DocumentViewSpy();
  const sut = new EvalPresenter(view, documents);
  trackForMemoryLeaks(sut, "EvalPresenter");
  return { sut, view, documents };
}
