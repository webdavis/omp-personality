import { expect, test } from "bun:test";
import { CommandHints } from "../../../src/modules/presentation/command-hints.ts";

test("describes /personality as opening the picker, or choosing the personality named", () => {
  expect(new CommandHints().description).toBe("Pick a personality for this session, or choose one by name");
});
