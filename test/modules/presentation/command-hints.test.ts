import { expect, test } from "bun:test";
import { CommandHints } from "../../../src/presentation/command-hints.ts";

test("describes /personality as choosing the agent's personality from a list or by name", () => {
  expect(new CommandHints().description).toBe("Choose the agent's personality: pick from a list, or name one");
});
