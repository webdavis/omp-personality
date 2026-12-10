import { expect, test } from "bun:test";
import { join } from "node:path";
import { OmpPluginSettings } from "../../src/settings/omp-plugin-settings.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;
const A_PROJECT_WITHOUT_SETTINGS = import.meta.dir;
const FIXTURE_LOCKFILE = join(
  import.meta.dir,
  "..",
  "fixtures",
  "omp-data-home",
  "omp",
  "plugins",
  "omp-plugins.lock.json",
);

test(
  "reads the settings omp has saved for this plugin",
  async () => {
    const sut = await makeSUT();

    expect(await sut.read(A_PROJECT_WITHOUT_SETTINGS)).toEqual({ default: "friendly" });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "saves and deletes a setting where omp reads it back",
  async () => {
    const { getPluginsLockfile } = await import("@oh-my-pi/pi-utils");
    expect(getPluginsLockfile()).toBe(FIXTURE_LOCKFILE);
    const saved = await Bun.file(FIXTURE_LOCKFILE).text();
    try {
      await (await makeSUT()).write(A_PROJECT_WITHOUT_SETTINGS, "default", "terse");
      const afterSaving = await (await makeSUT()).read(A_PROJECT_WITHOUT_SETTINGS);
      await (await makeSUT()).write(A_PROJECT_WITHOUT_SETTINGS, "default", undefined);
      const afterDeleting = await (await makeSUT()).read(A_PROJECT_WITHOUT_SETTINGS);

      expect([afterSaving, afterDeleting]).toEqual([{ default: "terse" }, {}]);
    } finally {
      await Bun.write(FIXTURE_LOCKFILE, saved);
    }
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function makeSUT() {
  const { getPluginSettings } = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/loader");
  const { PluginManager } = await import("@oh-my-pi/pi-coding-agent/extensibility/plugins/manager");
  return new OmpPluginSettings(getPluginSettings, (cwd) => new PluginManager(cwd));
}
