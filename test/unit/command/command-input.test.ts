import { expect, test } from "bun:test";
import { commandInputOf } from "../../../src/command/command-input.ts";

const NAMES = ["default", "friendly", "terse"];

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
