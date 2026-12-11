import { expect, test } from "bun:test";
import { SETTING_NAMES } from "../../src/settings/resolved-settings.ts";

const { settings } = (await Bun.file(new URL("../../package.json", import.meta.url)).json()).omp;

test("the manifest offers exactly the settings the extension reads", () => {
  expect(Object.keys(settings ?? {}).sort()).toEqual([...SETTING_NAMES].sort());
});
