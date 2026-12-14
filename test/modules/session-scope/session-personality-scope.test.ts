import { expect, test } from "bun:test";
import type { RecordedChoice } from "../../../src/modules/session-scope/recorded-choice.ts";
import { SessionPersonalityScope } from "../../../src/modules/session-scope/session-personality-scope.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { SessionHistoryFake } from "../helpers/session-history-fake.ts";

test("answers the name of the session's latest choice", async () => {
  const { sut } = makeSUT([{ name: "friendly" }, { name: "terse" }]);

  const answer = await sut.answer();

  expect(answer).toEqual({ name: "terse" });
});

test("answers off when the session's latest choice is off", async () => {
  const { sut } = makeSUT([{ name: "terse" }, { off: true, previous: "terse" }]);

  const answer = await sut.answer();

  expect(answer).toBe("off");
});

test("records a name set for the session as the session's latest choice", () => {
  const { sut, history } = makeSUT([{ name: "friendly" }]);

  sut.set("terse");

  expect(history.choices).toEqual([{ name: "friendly" }, { name: "terse" }]);
});

test("records off, with the personality in use before, when the session is paused", () => {
  const { sut, history } = makeSUT([{ name: "terse" }]);

  sut.pause("terse");

  expect(history.choices).toEqual([{ name: "terse" }, { off: true, previous: "terse" }]);
});

test("keeps the personality in use before the first off when the session is paused again", () => {
  const { sut, history } = makeSUT([{ off: true, previous: "terse" }]);

  sut.pause(undefined);

  expect(history.choices.at(-1)).toEqual({ off: true, previous: "terse" });
});

test("gives back the personality in use before off, recording it, when the session resumes", () => {
  const { sut, history } = makeSUT([{ off: true, previous: "terse" }]);

  const resumed = sut.resume();

  expect([resumed, history.choices.at(-1)]).toEqual(["terse", { name: "terse" }]);
});

test("gives back nothing, recording nothing, when the session resumes without being off", () => {
  const { sut, history } = makeSUT([{ name: "terse" }]);

  const resumed = sut.resume();

  expect([resumed, history.choices]).toEqual([undefined, [{ name: "terse" }]]);
});

test("gives back nothing, recording nothing, when nothing was in use before off", () => {
  const { sut, history } = makeSUT([{ off: true }]);

  const resumed = sut.resume();

  expect([resumed, history.choices]).toEqual([undefined, [{ off: true }]]);
});

test("gives the personality in use before off while the session is paused, recording nothing", () => {
  const { sut, history } = makeSUT([{ off: true, previous: "terse" }]);

  const paused = [sut.paused(), makeSUT([{ name: "terse" }]).sut.paused()];

  expect([paused, history.choices]).toEqual([["terse", undefined], [{ off: true, previous: "terse" }]]);
});

function makeSUT(choices: RecordedChoice[] = []) {
  const history = new SessionHistoryFake(choices);
  const sut = new SessionPersonalityScope(history);
  trackForMemoryLeaks(sut, "SessionPersonalityScope");
  return { sut, history };
}
