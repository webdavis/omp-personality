import { expect, test } from "bun:test";
import { catalogOf } from "../../../src/catalog/catalog.ts";
import { activePersonalityOf } from "../../../src/choice/active-personality.ts";
import { aPersonality } from "../../helpers/personalities.ts";

const CATALOG = [aPersonality("friendly"), aPersonality("terse")];

test("is the personality chosen for the session", () => {
  const active = activePersonalityOf({ choice: { name: "terse" }, personalities: CATALOG });

  expect(active).toEqual(aPersonality("terse"));
});

test("is none when the session turned personalities off", () => {
  const active = activePersonalityOf({ choice: { off: true, previous: "terse" }, personalities: CATALOG });

  expect(active).toBeUndefined();
});

test("is none when the chosen personality is no longer in the catalog", () => {
  const active = activePersonalityOf({ choice: { name: "pirate" }, personalities: CATALOG });

  expect(active).toBeUndefined();
});

test("is the user's default when the session chose none", () => {
  const active = activePersonalityOf({ choice: undefined, personalities: CATALOG, defaults: { user: "friendly" } });

  expect(active).toEqual(aPersonality("friendly"));
});

test("is the project's default over the user's", () => {
  const defaults = { user: "friendly", project: "terse" };

  const active = activePersonalityOf({ choice: undefined, personalities: CATALOG, defaults });

  expect(active).toEqual(aPersonality("terse"));
});

test("is none, over any default, when the session turned personalities off", () => {
  const defaults = { user: "friendly", project: "terse" };

  const active = activePersonalityOf({ choice: { off: true }, personalities: CATALOG, defaults });

  expect(active).toBeUndefined();
});

test("is the user's personality whose models match the current model, when nothing else is chosen", () => {
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = activePersonalityOf({
    choice: undefined,
    personalities: [...CATALOG, claude],
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(claude);
});

test("takes a model glob's characters other than * as they are", () => {
  const gpt = { ...aPersonality("gpt", "user"), models: ["openai/gpt-5.1"] };

  const active = activePersonalityOf({ choice: undefined, personalities: [...CATALOG, gpt], model: "openai/gpt-501" });

  expect(active).toBeUndefined();
});

test("matches * across the slash between a model's provider and its id", () => {
  const gpt = { ...aPersonality("gpt", "user"), models: ["*gpt-5*"] };

  const active = activePersonalityOf({ choice: undefined, personalities: [...CATALOG, gpt], model: "openai/gpt-5.1" });

  expect(active).toEqual(gpt);
});

test("is the user's personality matching the current model over the user's default", () => {
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = activePersonalityOf({
    choice: undefined,
    personalities: [...CATALOG, claude],
    defaults: { user: "friendly" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(claude);
});

test("is the user's default over a shipped personality matching the current model", () => {
  const claude = { ...aPersonality("claude", "bundled"), models: ["anthropic/claude-*"] };

  const active = activePersonalityOf({
    choice: undefined,
    personalities: [...CATALOG, claude],
    defaults: { user: "friendly" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(aPersonality("friendly"));
});

test("is the project's default over the user's personality matching the current model", () => {
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = activePersonalityOf({
    choice: undefined,
    personalities: [...CATALOG, claude],
    defaults: { project: "terse" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(aPersonality("terse"));
});

test("is the project's personality matching the current model over the project's default", () => {
  const claude = { ...aPersonality("claude", "project"), models: ["anthropic/claude-*"] };

  const active = activePersonalityOf({
    choice: undefined,
    personalities: [...CATALOG, claude],
    defaults: { project: "terse" },
    model: "anthropic/claude-opus-4-5",
  });

  expect(active).toEqual(claude);
});

test("is the first by name of the catalog's personalities in one scope that match the current model", () => {
  const sonnet = { ...aPersonality("sonnet", "user"), models: ["anthropic/*"] };
  const claude = { ...aPersonality("claude", "user"), models: ["anthropic/claude-*"] };

  const active = activePersonalityOf({
    choice: undefined,
    personalities: catalogOf([sonnet, claude]),
    model: "anthropic/claude-sonnet-4-5",
  });

  expect(active).toEqual(claude);
});

test("matches no personality to the model while omp has none", () => {
  const any = { ...aPersonality("any", "user"), models: ["*"] };

  const active = activePersonalityOf({ choice: undefined, personalities: [...CATALOG, any], model: undefined });

  expect(active).toBeUndefined();
});
