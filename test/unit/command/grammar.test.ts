import { expect, test } from "bun:test";
import { argumentCompletionsOf, COMMAND_DESCRIPTION, commandInputOf } from "../../../src/command/grammar.ts";
import { aPersonality } from "../../helpers/personalities.ts";

const NAMES = ["default", "friendly", "terse"];
const PERSONALITIES = [aPersonality("friendly"), { ...aPersonality("terse"), description: "Short replies" }];
const FRIENDLY = { value: "friendly ", label: "friendly", description: undefined };
const TERSE = { value: "terse ", label: "terse", description: "Short replies" };
const OFF = { value: "off ", label: "off", description: "Go back to omp's own personality" };
const ON = { value: "on ", label: "on", description: "Turn the personality used before off back on" };
const SHOW = { value: "show ", label: "show", description: "Show the personality in use" };
const EDIT = { value: "edit ", label: "edit", description: "Open a personality in your editor" };

test("reads a personality's name", () => {
  expect(commandInputOf(" terse ", NAMES)).toEqual({ name: "terse" });
});

test.each([
  ["off", { off: true } as const],
  ["on", { on: true } as const],
])("reads %s", (args, input) => {
  expect(commandInputOf(args, NAMES)).toEqual(input);
});

test("names the choices for a personality it does not know", () => {
  expect(commandInputOf("pirate", NAMES)).toEqual({
    problem: { kind: "unknown name", name: "pirate", choices: ["default", "friendly", "terse", "off", "on"] },
  });
});

test("asks for a personality's name when given none", () => {
  expect(commandInputOf("  ", NAMES)).toEqual({
    problem: { kind: "no name", choices: ["default", "friendly", "terse", "off", "on"], editing: false },
  });
});

test.each([
  ["terse --save", { name: "terse", save: "user" } as const],
  ["terse --project", { name: "terse", save: "project" } as const],
  ["off --save", { off: true, save: "user" } as const],
  ["--project off", { off: true, save: "project" } as const],
])("reads %s as saving the default for that scope", (args, input) => {
  expect(commandInputOf(args, NAMES)).toEqual(input);
});

test.each([
  ["terse --everywhere", { kind: "unknown option", option: "--everywhere" } as const],
  ["terse --save --project", { kind: "both scopes" } as const],
  ["on --save", { kind: "option after subcommand", subcommand: "on" } as const],
  ["show --project", { kind: "option after subcommand", subcommand: "show" } as const],
  ["edit terse --save", { kind: "option after subcommand", subcommand: "edit" } as const],
])("names the problem with the options in %s and changes nothing", (args, problem) => {
  expect(commandInputOf(args, NAMES)).toEqual({ problem });
});

test("names the personalities it can edit for a name it does not know", () => {
  expect(commandInputOf("edit pirate", NAMES)).toEqual({
    problem: { kind: "unknown name", name: "pirate", choices: NAMES },
  });
});

test("asks which personality to edit when given none", () => {
  expect(commandInputOf("edit", NAMES)).toEqual({
    problem: { kind: "no name", choices: NAMES, editing: true },
  });
});

test.each(["on", "show", "edit", "off"])('reads "%s" in quotes as the personality of that name', (name) => {
  expect(commandInputOf(`"${name}"`, [...NAMES, name])).toEqual({ name });
});

test("reads a personality's name in quotes with the option that saves it", () => {
  expect(commandInputOf('"show" --save', [...NAMES, "show"])).toEqual({ name: "show", save: "user" });
});

test("names the choices for a name in quotes that it does not know", () => {
  expect(commandInputOf('"pirate"', NAMES)).toEqual({
    problem: { kind: "unknown name", name: "pirate", choices: ["default", "friendly", "terse", "off", "on"] },
  });
});

test("puts the names that are also subcommands in quotes among the choices", () => {
  expect(commandInputOf("pirate", ["show", "terse"])).toEqual({
    problem: { kind: "unknown name", name: "pirate", choices: ['"show"', "terse", "off", "on"] },
  });
});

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

test("describes the command with every subcommand it reads", () => {
  expect(COMMAND_DESCRIPTION).toBe(
    "Swap omp's personality for this session: /personality <name>, off, on, show or edit <name>",
  );
});
