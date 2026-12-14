import { expect, test } from "bun:test";
import type { ConnectProblem } from "../../src/eval/connect-problem.ts";
import { REVIEW_INSTRUCTIONS, SCORE_INSTRUCTIONS } from "../../src/eval/eval-instructions.ts";
import { PersonalityEval } from "../../src/eval/personality-eval.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { EvalListenerSpy } from "../helpers/eval-listener-spy.ts";
import { ModelCallStub } from "../helpers/model-call-stub.ts";
import { ModelConnectionFake } from "../helpers/model-connection-fake.ts";
import { PersonalityStoreStub } from "../helpers/personality-store-stub.ts";
import { TestPromptsStub } from "../helpers/test-prompts-stub.ts";

const TERSE = { name: "terse", instructions: "Short replies.", reminder: "Keep it short." };
const PROMPTS = ["What is a closure?", "How do I rename a branch?", "Explain the event loop."];

test("announces the model, the judge and the n prompts, then reviews the personality and asks and scores each, keeping each reply of the first n prompts in turn", async () => {
  const connection = new ModelConnectionFake();
  const { sut, listener } = makeSUT(connection);

  const outcome = await sut.run("terse", 2, listener);

  expect(listener.started).toEqual([["terse", "anthropic/claude-opus-4-5", "openai/gpt-5", 2]]);
  expect(connection.calls.map((call) => ("ask" in call ? call.ask : `as ${call.askAs}: ${call.message}`))).toEqual([
    REVIEW_INSTRUCTIONS,
    "as terse: What is a closure?",
    SCORE_INSTRUCTIONS,
    "as terse: How do I rename a branch?",
    SCORE_INSTRUCTIONS,
  ]);
  expect(outcome).toEqual({
    name: "terse",
    model: "anthropic/claude-opus-4-5",
    judge: "openai/gpt-5",
    review: { reminder: true, instructionWords: 2, findings: "- No findings." },
    replies: [
      { prompt: "What is a closure?", reply: "Renamed it here.", words: 3, score: 4, reason: "Short and plain." },
      {
        prompt: "How do I rename a branch?",
        reply: "Renamed it here.",
        words: 3,
        score: 4,
        reason: "Short and plain.",
      },
    ],
    stopped: undefined,
  });
  expect(connection.closed).toBe(true);
});

test("keeps a verdict it cannot read a score from as the reason, with no score", async () => {
  const connection = new ModelConnectionFake();
  connection.verdict = "Mostly fine.\nIt is short.";
  const { sut, listener } = makeSUT(connection);

  const outcome = await sut.run("terse", 1, listener);

  expect("replies" in outcome && outcome.replies).toEqual([
    { prompt: "What is a closure?", reply: "Renamed it here.", words: 3, score: undefined, reason: "Mostly fine." },
  ]);
});

test("stops calling the model once cancelled, and reports the parts that finished", async () => {
  const connection = new ModelConnectionFake();
  connection.cancelAfter = 4;
  const { sut, listener } = makeSUT(connection);

  const outcome = await sut.run("terse", 3, listener);

  expect(connection.calls).toHaveLength(4);
  expect(outcome).toMatchObject({
    replies: [
      { prompt: "What is a closure?", score: 4 },
      { prompt: "How do I rename a branch?", words: 3, score: undefined, reason: "" },
    ],
    stopped: "cancelled",
  });
  expect(connection.closed).toBe(true);
});

test("stops at a call that fails, reporting why and the parts that finished", async () => {
  const connection = new ModelConnectionFake();
  connection.failAt = 4;
  const { sut, listener } = makeSUT(connection);

  const outcome = await sut.run("terse", 3, listener);

  expect(connection.calls).toHaveLength(4);
  expect(outcome).toMatchObject({ replies: [{ prompt: "What is a closure?", score: 4 }], stopped: "overloaded" });
  expect(connection.closed).toBe(true);
});

test("reports a call that fails because it was cancelled as cancelled", async () => {
  const connection = new ModelConnectionFake();
  connection.failAt = 2;
  connection.cancelAfter = 2;
  const { sut, listener } = makeSUT(connection);

  const outcome = await sut.run("terse", 3, listener);

  expect(outcome).toMatchObject({ replies: [], stopped: "cancelled" });
});

test.each([
  [Infinity, "overloaded"],
  [3, "cancelled"],
])(
  "keeps a reply with no score when asking for its score fails or is cancelled: cancelled after %p calls",
  async (cancelAfter, stopped) => {
    const connection = new ModelConnectionFake();
    connection.failAt = 3;
    connection.cancelAfter = cancelAfter;
    const { sut, listener } = makeSUT(connection);

    const outcome = await sut.run("terse", 3, listener);

    expect(outcome).toMatchObject({
      replies: [{ prompt: "What is a closure?", reply: "Renamed it here.", words: 3, score: undefined, reason: "" }],
      stopped,
    });
  },
);

test.each([
  [{ problem: "no model" } as const],
  [{ problem: "no auth", model: "anthropic/claude-opus-4-5", reason: "No API key" } as const],
])("runs nothing when the model cannot be reached: %p", async (problem) => {
  const { sut, listener } = makeSUT(problem);

  const outcome = await sut.run("terse", 3, listener);

  expect([outcome, listener.started]).toEqual([problem, []]);
});

test("runs nothing, and reaches no model, for a personality the store cannot give", async () => {
  const connection = new ModelConnectionFake();
  const { sut, listener } = makeSUT(connection);

  const outcome = await sut.run("gone", 3, listener);

  expect([outcome, listener.started, connection.calls]).toEqual([{ problem: "unavailable" }, [], []]);
});

test.each([0, 4, 2.5, Number.NaN])(
  "runs nothing for a limit of %p, giving how many test prompts there are",
  async (limit) => {
    const connection = new ModelConnectionFake();
    const { sut, listener } = makeSUT(connection);

    const outcome = await sut.run("terse", limit, listener);

    expect([outcome, listener.started, connection.calls]).toEqual([{ problem: "bad limit", most: 3 }, [], []]);
  },
);

test.each([
  [PROMPTS, 3],
  [[...PROMPTS, ...PROMPTS], 5],
])("asks 5 test prompts when given no limit, or every one when there are fewer", async (prompts, asked) => {
  const { sut, listener } = makeSUT(new ModelConnectionFake(), prompts);

  const outcome = await sut.run("terse", undefined, listener);

  expect("replies" in outcome && outcome.replies.length).toBe(asked);
});

test.each([undefined, 1])("runs nothing when there are no test prompts, whatever the limit: %p", async (limit) => {
  const connection = new ModelConnectionFake();
  const { sut, listener } = makeSUT(connection, []);

  const outcome = await sut.run("terse", limit, listener);

  expect([outcome, listener.started, connection.calls]).toEqual([{ problem: "no prompts" }, [], []]);
});

function makeSUT(connection: ModelConnectionFake | ConnectProblem, prompts = PROMPTS) {
  const listener = new EvalListenerSpy();
  const sut = new PersonalityEval(
    new PersonalityStoreStub([TERSE]),
    new ModelCallStub(connection),
    new TestPromptsStub(prompts),
  );
  trackForMemoryLeaks(sut, "PersonalityEval");
  return { sut, listener };
}
