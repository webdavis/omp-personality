import { expect, test } from "bun:test";
import { catalogOf } from "../../../src/catalog/catalog.ts";
import { Choice, CHOICE_ENTRY, missingDefaultsOf } from "../../../src/choice/choice.ts";
import { ChoiceLogSpy } from "../../helpers/choice-log-spy.ts";
import { aPersonality } from "../../helpers/personalities.ts";

const CATALOG = [aPersonality("friendly"), aPersonality("terse")];

test("is the personality chosen for the session", () => {
  const active = Choice.NONE.choose("terse").activeIn({ personalities: CATALOG });

  expect(active).toEqual(aPersonality("terse"));
});

test("is none when the session turned personalities off", () => {
  const active = Choice.NONE.choose("terse").off(aPersonality("terse")).activeIn({ personalities: CATALOG });

  expect(active).toBeUndefined();
});

test("is none when the chosen personality is no longer in the catalog", () => {
  const active = Choice.NONE.choose("pirate").activeIn({ personalities: CATALOG });

  expect(active).toBeUndefined();
});

test("is the user's default when the session chose none", () => {
  const active = Choice.NONE.activeIn({ personalities: CATALOG, defaults: { user: "friendly" } });

  expect(active).toEqual(aPersonality("friendly"));
});

test("is the project's default over the user's", () => {
  const defaults = { user: "friendly", project: "terse" };

  const active = Choice.NONE.activeIn({ personalities: CATALOG, defaults });

  expect(active).toEqual(aPersonality("terse"));
});

test("is the user's default when the project's names no personality", () => {
  const defaults = { user: "friendly", project: "pirate" };

  const active = Choice.NONE.activeIn({ personalities: CATALOG, defaults });

  expect(active).toEqual(aPersonality("friendly"));
});

test("is none, over any default, when the session turned personalities off", () => {
  const defaults = { user: "friendly", project: "terse" };

  const active = Choice.NONE.off(undefined).activeIn({ personalities: CATALOG, defaults });

  expect(active).toBeUndefined();
});

test("is the user's personality whose models match the current model, when nothing else is chosen", () => {
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = Choice.NONE.activeIn({ personalities: [...CATALOG, claude], model: "anthropic/claude-opus-4-5" });

  expect(active).toEqual(claude);
});

test("takes a model glob's characters other than * as they are", () => {
  const gpt = { ...aPersonality("gpt", "user"), models: ["openai/gpt-5.1"] };

  const active = Choice.NONE.activeIn({ personalities: [...CATALOG, gpt], model: "openai/gpt-501" });

  expect(active).toBeUndefined();
});

test("matches * across the slash between a model's provider and its id", () => {
  const gpt = { ...aPersonality("gpt", "user"), models: ["*gpt-5*"] };

  const active = Choice.NONE.activeIn({ personalities: [...CATALOG, gpt], model: "openai/gpt-5.1" });

  expect(active).toEqual(gpt);
});

test("is the user's personality matching the current model over the user's default", () => {
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = Choice.NONE.activeIn({
    personalities: [...CATALOG, claude],
    defaults: { user: "friendly" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(claude);
});

test("is the user's default over a shipped personality matching the current model", () => {
  const claude = { ...aPersonality("claude", "bundled"), models: ["anthropic/claude-*"] };

  const active = Choice.NONE.activeIn({
    personalities: [...CATALOG, claude],
    defaults: { user: "friendly" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(aPersonality("friendly"));
});

test("is the project's default over the user's personality matching the current model", () => {
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = Choice.NONE.activeIn({
    personalities: [...CATALOG, claude],
    defaults: { project: "terse" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(aPersonality("terse"));
});

test("is the project's personality matching the current model over the project's default", () => {
  const claude = { ...aPersonality("claude", "project"), models: ["anthropic/claude-*"] };

  const active = Choice.NONE.activeIn({
    personalities: [...CATALOG, claude],
    defaults: { project: "terse" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(claude);
});

test("is the first by name of the catalog's personalities in one scope that match the current model", () => {
  const sonnet = { ...aPersonality("sonnet", "user"), models: ["anthropic/*"] };
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = Choice.NONE.activeIn({
    personalities: catalogOf([sonnet, claude]),
    model: "anthropic/claude-sonnet-4-5",
  });

  expect(active).toEqual(claude);
});

test("matches no personality to the model while omp has none", () => {
  const any = { ...aPersonality("any", "user"), models: ["*"] };

  const active = Choice.NONE.activeIn({ personalities: [...CATALOG, any], model: undefined });

  expect(active).toBeUndefined();
});

test("turns back on the personality active before it was turned off, and names it", () => {
  const off = Choice.NONE.off(aPersonality("friendly"));

  const on = off.on();

  expect(on?.chosen).toBe("friendly");
  expect(on?.activeIn({ personalities: CATALOG })).toEqual(aPersonality("friendly"));
});

test("still turns the last active personality back on after being turned off twice", () => {
  const off = Choice.NONE.choose("terse").off(aPersonality("terse")).off(undefined);

  const on = off.on();

  expect(on?.chosen).toBe("terse");
});

test.each([
  ["nothing was chosen", Choice.NONE],
  ["nothing was active before off", Choice.NONE.off(undefined)],
  ["a personality is on", Choice.NONE.choose("terse")],
])("has nothing to turn back on when %s", (_, choice) => {
  expect(choice.on()).toBeUndefined();
});

test("records the choice it is in the form it is restored from", () => {
  const log = new ChoiceLogSpy();

  Choice.NONE.choose("terse").off(aPersonality("terse")).recordIn(log);
  const restored = Choice.restoredFrom(
    log.messages.map((data) => ({ type: "custom", customType: CHOICE_ENTRY, data })),
  );

  expect(log.messages).toEqual([{ off: true, previous: "terse" }]);
  expect(restored.on()?.chosen).toBe("terse");
});

test("is the latest choice recorded in the session's entries", () => {
  const entries = [
    { type: "custom", customType: CHOICE_ENTRY, data: { name: "terse" } },
    { type: "message" },
    { type: "custom", customType: "another-extension", data: { name: "friendly" } },
    { type: "custom", customType: CHOICE_ENTRY, data: { off: true, previous: "terse" } },
    { type: "message" },
  ];

  const restored = Choice.restoredFrom(entries);

  expect(restored.activeIn({ personalities: CATALOG })).toBeUndefined();
  expect(restored.on()?.chosen).toBe("terse");
});

test.each([
  ["text", "terse"],
  ["a name that is not text", { name: 7 }],
  ["off that is not true", { off: "yes" }],
  ["a previous name that is not text", { off: true, previous: 7 }],
])("skips a recorded choice holding %s", (_, data) => {
  const entries = [
    { type: "custom", customType: CHOICE_ENTRY, data: { name: "terse" } },
    { type: "custom", customType: CHOICE_ENTRY, data },
  ];

  expect(Choice.restoredFrom(entries).chosen).toBe("terse");
});

test("names each saved default that names no personality, the project's first", () => {
  const missing = missingDefaultsOf({ personalities: CATALOG, defaults: { user: "pirate", project: "ghost" } });

  expect(missing).toEqual([
    'omp-personality: there is no personality named "ghost", so this project\'s default is skipped.',
    'omp-personality: there is no personality named "pirate", so your default is skipped.',
  ]);
});

test("names no saved default that names a personality", () => {
  const missing = missingDefaultsOf({ personalities: CATALOG, defaults: { user: "friendly", project: "terse" } });

  expect(missing).toEqual([]);
});
