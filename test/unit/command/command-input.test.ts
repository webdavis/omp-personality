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
    problem:
      'omp-personality: there is no personality named "pirate". Choose one of: default, friendly, terse, off, on.',
  });
});

test("asks for a personality's name when given none", () => {
  expect(commandInputOf("  ", NAMES)).toEqual({
    problem: "omp-personality: name a personality. Choose one of: default, friendly, terse, off, on.",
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
  ["terse --everywhere", 'omp-personality: /personality has no option "--everywhere". Use --save or --project.'],
  ["terse --save --project", "omp-personality: use one of --save or --project, not both."],
  ["on --save", "omp-personality: on takes no option."],
  ["show --project", "omp-personality: show takes no option."],
  ["edit terse --save", "omp-personality: edit takes no option."],
])("names the problem with the options in %s and changes nothing", (args, problem) => {
  expect(commandInputOf(args, NAMES)).toEqual({ problem });
});

test("names the personalities it can edit for a name it does not know", () => {
  expect(commandInputOf("edit pirate", NAMES)).toEqual({
    problem: 'omp-personality: there is no personality named "pirate". Choose one of: default, friendly, terse.',
  });
});

test("asks which personality to edit when given none", () => {
  expect(commandInputOf("edit", NAMES)).toEqual({
    problem: "omp-personality: name a personality to edit. Choose one of: default, friendly, terse.",
  });
});
