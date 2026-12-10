import { expect, test } from "bun:test";
import { agentStartOf, forMainAgent } from "../../../src/turn/turn.ts";

test("leaves the turn to omp when there is neither a prompt nor a reminder to give", () => {
  const result = agentStartOf(undefined, undefined);

  expect(result).toBeUndefined();
});

test("gives omp the prompt with the personality swapped in, and no reminder", () => {
  const result = agentStartOf(["# Personality\nThe terse personality."], undefined);

  expect(result).toEqual({ systemPrompt: ["# Personality\nThe terse personality."], message: undefined });
});

test("hands the model the reminder next to the message, kept out of the transcript", () => {
  const result = agentStartOf(undefined, "Keep replies short.");

  expect(result).toEqual({
    systemPrompt: undefined,
    message: { customType: "omp-personality-reminder", content: "Keep replies short.", display: false },
  });
});

test("passes the main agent's event to the hook and returns what the hook returns", () => {
  const { sut, calls } = makeSUT();

  const result = sut("event", { agent: { kind: "main" } });

  expect([result, calls]).toEqual(["handled", ["event"]]);
});

test("leaves a subagent's event alone", () => {
  const { sut, calls } = makeSUT();

  const result = sut("event", { agent: { kind: "sub" } });

  expect([result, calls]).toEqual([undefined, []]);
});

function makeSUT() {
  const calls: string[] = [];
  const sut = forMainAgent((event: string) => {
    calls.push(event);
    return "handled";
  });
  return { sut, calls };
}
