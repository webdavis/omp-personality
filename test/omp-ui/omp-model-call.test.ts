import { expect, test } from "bun:test";
import { NO_TOOLS_INSTRUCTIONS } from "../../src/eval/eval-instructions.ts";
import type { ModelConnection } from "../../src/eval/model-connection.ts";
import { OmpContext } from "../../src/omp-context/omp-context.ts";
import { OmpModelCall } from "../../src/omp-ui/omp-model-call.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { UserPluginSettingsStub } from "../helpers/user-plugin-settings-stub.ts";
import { OmpFake } from "../helpers/omp-fake.ts";

test("reaches no model while omp has none in use", async () => {
  const { sut, completer } = makeSUT();

  expect(await sut.connect()).toEqual({ problem: "no model" });
  expect(completer.calls).toEqual([]);
});

test("reaches no model omp cannot authenticate with, telling why", async () => {
  const { sut, omp, context, completer } = makeSUT();
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  omp.auth = { ok: false, error: 'No API key found for "anthropic"' };
  context.update(omp.context() as never);

  expect(await sut.connect()).toEqual({
    problem: "no auth",
    model: "anthropic/claude-opus-4-5",
    reason: 'No API key found for "anthropic"',
  });
  expect(completer.calls).toEqual([]);
});

test("asks the model in use with a clean context, giving the text of its reply", async () => {
  const { sut, omp, completer } = connectable();
  completer.reply = {
    content: [
      { type: "thinking", thinking: "Hmm." },
      { type: "text", text: "Renamed " },
      { type: "text", text: "it." },
    ],
    stopReason: "stop",
  };

  const connection = (await sut.connect()) as ModelConnection;
  const reply = await connection.ask("You score replies.", "Score this.");

  expect([connection.model, reply]).toEqual(["anthropic/claude-opus-4-5", "Renamed it."]);
  expect(completer.calls).toEqual([
    {
      model: omp.model as never,
      context: {
        systemPrompt: ["You score replies."],
        messages: [{ role: "user", content: "Score this.", timestamp: expect.any(Number) }],
      },
      options: { apiKey: "key", headers: { "x-team": "core" }, signal: expect.any(AbortSignal) },
    },
  ]);
});

test("asks as a personality: omp's system prompt with the personality swapped in and no tools offered, and its reminder after the prompt", async () => {
  const { sut, completer } = connectable();

  const connection = (await sut.connect()) as ModelConnection;
  const reply = await connection.askAs(
    { name: "terse", instructions: "Short replies.", reminder: "Keep it short." },
    "What is a closure?",
  );

  expect(reply).toBe("Renamed it.");
  expect(completer.calls.map(({ context }) => context)).toEqual([
    {
      systemPrompt: ["You are omp.\n\n# Personality\nShort replies.", "the next part", NO_TOOLS_INSTRUCTIONS],
      messages: [
        { role: "user", content: "What is a closure?", timestamp: expect.any(Number) },
        { role: "developer", content: "Keep it short.", timestamp: expect.any(Number) },
      ],
    },
  ]);
});

test("asks as a personality with no reminder with the prompt alone", async () => {
  const { sut, completer } = connectable();

  const connection = (await sut.connect()) as ModelConnection;
  await connection.askAs({ name: "terse", instructions: "Short replies." }, "What is a closure?");

  expect(completer.calls.map(({ context }) => context.messages)).toEqual([
    [{ role: "user", content: "What is a closure?", timestamp: expect.any(Number) }],
  ]);
});

test("reaches no model when omp's system prompt has no personality part to swap", async () => {
  const { sut, omp, context, completer } = connectable();
  omp.systemPrompt = ["You are omp."];
  context.update(omp.context() as never);

  expect(await sut.connect()).toEqual({ problem: "no personality part" });
  expect(completer.calls).toEqual([]);
});

test.each([
  [{ content: [], stopReason: "error" as const, errorMessage: "Overloaded" }, "Overloaded"],
  [{ content: [], stopReason: "aborted" as const }, "aborted"],
  [{ content: [{ type: "text" as const, text: "A closure is" }], stopReason: "length" as const }, "length"],
  [{ content: [], stopReason: "toolUse" as const }, "toolUse"],
])("fails a call whose reply did not finish: %p", async (reply, reason) => {
  const { sut, completer } = connectable();
  completer.reply = reply;

  const connection = (await sut.connect()) as ModelConnection;

  await expect(connection.ask("You score replies.", "Score this.")).rejects.toThrow(reason);
});

test.each(["\x1b", "\x1b[27u"])("cancels the calls when the user presses Esc: %p", async (escape) => {
  const { sut, omp, completer } = connectable();
  const connection = (await sut.connect()) as ModelConnection;

  const typed = omp.terminalInputs.map((handler) => handler("a"));
  const escaped = omp.terminalInputs.map((handler) => handler(escape));
  await connection.ask("You score replies.", "Score this.");

  expect([typed, escaped, connection.cancelled(), completer.calls[0]!.options!.signal!.aborted]).toEqual([
    [undefined],
    [{ consume: true }],
    true,
    true,
  ]);
});

test("stops listening for Esc once closed", async () => {
  const { sut, omp } = connectable();
  const connection = (await sut.connect()) as ModelConnection;

  connection.close();

  expect(omp.terminalInputs).toEqual([]);
});

test("judges with the model the evalJudgeModel setting names, authenticated for it, and replies with the model in use", async () => {
  const { sut, omp, context, completer, settings } = connectable();
  const judge = { provider: "openai", id: "gpt-5" };
  omp.knownModels.push(judge);
  omp.auths.openai = { ok: true, apiKey: "openai-key" };
  settings.settings.set("@webdavis/omp-personality", { evalJudgeModel: "openai/gpt-5" });
  context.update(omp.context() as never);

  const connection = (await sut.connect()) as ModelConnection;
  await connection.ask("You score replies.", "Score this.");
  await connection.askAs({ name: "terse", instructions: "Short replies." }, "What is a closure?");

  expect([connection.model, connection.judge]).toEqual(["anthropic/claude-opus-4-5", "openai/gpt-5"]);
  expect(completer.calls.map(({ model, options }) => [`${model.provider}/${model.id}`, options?.apiKey])).toEqual([
    ["openai/gpt-5", "openai-key"],
    ["anthropic/claude-opus-4-5", "key"],
  ]);
});

test.each(["openai/gpt-9", "gpt-5"])(
  "reaches no model when evalJudgeModel names one omp does not know: %p",
  async (judge) => {
    const { sut, omp, context, completer, settings } = connectable();
    omp.knownModels.push({ provider: "openai", id: "gpt-5" });
    settings.settings.set("@webdavis/omp-personality", { evalJudgeModel: judge });
    context.update(omp.context() as never);

    expect(await sut.connect()).toEqual({ problem: "unknown judge", judge });
    expect([completer.calls, omp.terminalInputs]).toEqual([[], []]);
  },
);

test("reaches no model when omp cannot authenticate with the judge, naming the judge", async () => {
  const { sut, omp, context, completer, settings } = connectable();
  omp.knownModels.push({ provider: "openai", id: "gpt-5" });
  omp.auths.openai = { ok: false, error: 'No API key found for "openai"' };
  settings.settings.set("@webdavis/omp-personality", { evalJudgeModel: "openai/gpt-5" });
  context.update(omp.context() as never);

  expect(await sut.connect()).toEqual({
    problem: "no auth",
    model: "openai/gpt-5",
    reason: 'No API key found for "openai"',
  });
  expect(completer.calls).toEqual([]);
});

function connectable() {
  const made = makeSUT();
  made.omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  made.context.update(made.omp.context() as never);
  return made;
}

function makeSUT() {
  const omp = new OmpFake();
  const context = new OmpContext();
  context.update(omp.context() as never);
  const completer = new ModelCompleterSpy();
  const settings = new UserPluginSettingsStub();
  const sut = new OmpModelCall(context, completer, settings);
  trackForMemoryLeaks(sut, "OmpModelCall");
  return { sut, omp, context, completer, settings };
}
