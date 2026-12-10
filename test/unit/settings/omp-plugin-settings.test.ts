import { expect, test } from "bun:test";
import { OmpPluginSettings } from "../../../src/settings/omp-plugin-settings.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("reads what omp has stored for this plugin in the project it is given", async () => {
  const { sut, messages } = makeSUT();

  const settings = await sut.read("/repo");

  expect([settings, messages]).toEqual([{ default: "terse" }, [["read", "@webdavis/omp-personality", "/repo"]]]);
});

test("saves a setting through omp's plugin manager for the project", async () => {
  const { sut, messages } = makeSUT();

  await sut.write("/repo", "default", "terse");

  expect(messages).toEqual([["set", "@webdavis/omp-personality", "default", "terse"]]);
});

test("deletes a setting written as undefined through omp's plugin manager", async () => {
  const { sut, messages } = makeSUT();

  await sut.write("/repo", "default", undefined);

  expect(messages).toEqual([["delete", "@webdavis/omp-personality", "default"]]);
});

test("names omp's plugin settings as where its settings come from", () => {
  const { sut } = makeSUT();

  expect(sut.where()).toBe("omp's plugin settings");
});

function makeSUT() {
  const messages: unknown[][] = [];
  const manager = {
    setPluginSetting: async (...args: unknown[]) => {
      messages.push(["set", ...args]);
    },
    deletePluginSetting: async (...args: unknown[]) => {
      messages.push(["delete", ...args]);
    },
  };
  const read = async (...args: unknown[]) => {
    messages.push(["read", ...args]);
    return { default: "terse" };
  };
  const sut = new OmpPluginSettings(read, () => manager);
  trackForMemoryLeaks(sut, "OmpPluginSettings");
  return { sut, messages };
}
