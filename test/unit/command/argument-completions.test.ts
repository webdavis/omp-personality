import { expect, test } from "bun:test";
import { argumentCompletionsOf } from "../../../src/command/argument-completions.ts";
import { aPersonality } from "../../helpers/personalities.ts";

const PERSONALITIES = [aPersonality("friendly"), { ...aPersonality("terse"), description: "Short replies" }];
const FRIENDLY = { value: "friendly ", label: "friendly", description: undefined };
const TERSE = { value: "terse ", label: "terse", description: "Short replies" };
const OFF = { value: "off ", label: "off", description: "Go back to omp's own personality" };
const ON = { value: "on ", label: "on", description: "Turn the personality used before off back on" };
const SHOW = { value: "show ", label: "show", description: "Show the personality in use" };
const EDIT = { value: "edit ", label: "edit", description: "Open a personality in your editor" };

test.each([
  ["", [FRIENDLY, TERSE, OFF, ON, SHOW, EDIT]],
  ["t", [TERSE]],
  ["o", [OFF, ON]],
  ["pirate", []],
])("offers the personalities and the subcommands that start with %p", (prefix, completions) => {
  expect(argumentCompletionsOf(prefix, PERSONALITIES)).toEqual(completions);
});

test.each([
  ["edit ", ["friendly", "terse"]],
  ["edit t", ["terse"]],
])("offers the personalities to edit after %p", (prefix, labels) => {
  const completions = argumentCompletionsOf(prefix, PERSONALITIES);

  expect(completions.map(({ value }) => value)).toEqual(labels.map((label) => `edit ${label} `));
});

test.each([
  ["terse ", ["terse --save ", "terse --project "]],
  ["off --p", ["off --project "]],
  ["terse --save ", []],
  ["show ", []],
  ["edit terse ", []],
])("offers the options that save a default after a personality or off: %p", (prefix, values) => {
  const completions = argumentCompletionsOf(prefix, PERSONALITIES);

  expect(completions.map(({ value }) => value)).toEqual(values);
});

test.each([
  ["s", ['"show" ', "show "]],
  ['"s', ['"show" ']],
  ['"show" ', ['"show" --save ', '"show" --project ']],
  ["edit s", ["edit show "]],
])("offers a personality named like a subcommand in quotes, except after edit: %p", (prefix, values) => {
  const completions = argumentCompletionsOf(prefix, [aPersonality("show")]);

  expect(completions.map(({ value }) => value)).toEqual(values);
});
