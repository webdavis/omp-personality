import { expect, test } from "bun:test";
import { activePersonalityOf } from "../../../src/choice/active-personality.ts";
import { aPersonality } from "../../helpers/personalities.ts";

const CATALOG = [aPersonality("friendly"), aPersonality("terse")];

test("is the personality chosen for the session", () => {
  const active = activePersonalityOf({ choice: { name: "terse" }, personalities: CATALOG });

  expect(active).toEqual(aPersonality("terse"));
});
