import { expect, test } from "bun:test";
import { resolvedSettingsOf } from "../../../src/settings/resolved-settings.ts";

const USER = "omp's plugin settings";
const PROJECT = "/repo/.omp/omp-personality.json";

test("resolves no defaults with nothing stored", () => {
  const settings = resolvedSettingsOf({ stored: {}, from: USER }, { stored: {}, from: PROJECT });

  expect(settings).toEqual({ defaults: {}, notices: [] });
});

test("keeps the user's default and the project's default apart", () => {
  const settings = resolvedSettingsOf(
    { stored: { default: "friendly" }, from: USER },
    { stored: { default: "terse" }, from: PROJECT },
  );

  expect(settings.defaults).toEqual({ user: "friendly", project: "terse" });
});
