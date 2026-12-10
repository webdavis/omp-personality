import { expect, test } from "bun:test";
import { commandInputOf } from "../../../src/command/command-input.ts";

const NAMES = ["default", "friendly", "terse"];

test("reads a personality's name", () => {
  expect(commandInputOf(" terse ", NAMES)).toEqual({ name: "terse" });
});
