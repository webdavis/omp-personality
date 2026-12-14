import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OmpUserPluginSettings } from "../../src/omp-ui/omp-user-plugin-settings.ts";

const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));
const lockfile = join(scratch, "omp-plugins.lock.json");

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test("reads a plugin's settings from the user's plugin lock file", async () => {
  mkdirSync(scratch, { recursive: true });
  writeFileSync(
    lockfile,
    JSON.stringify({ plugins: {}, settings: { "@webdavis/omp-personality": { showStatus: false } } }),
  );

  const settings = await new OmpUserPluginSettings(lockfile).read("@webdavis/omp-personality");

  expect(settings).toEqual({ showStatus: false });
});

test("reads no settings when the lock file is not there or not JSON", async () => {
  const missing = await new OmpUserPluginSettings(lockfile).read("@webdavis/omp-personality");
  mkdirSync(scratch, { recursive: true });
  writeFileSync(lockfile, "not json");

  const broken = await new OmpUserPluginSettings(lockfile).read("@webdavis/omp-personality");

  expect([missing, broken]).toEqual([{}, {}]);
});
