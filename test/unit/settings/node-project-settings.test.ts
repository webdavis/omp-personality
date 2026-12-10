import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeProjectSettings } from "../../../src/settings/node-project-settings.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const project = mkdtempSync(join(tmpdir(), "omp-personality-project-"));
const file = join(project, ".omp", "omp-personality.json");

afterEach(() => rmSync(project, { recursive: true, force: true }));

test("reads the settings in the project's .omp/omp-personality.json", async () => {
  const { sut } = makeSUT();
  aSettingsFile({ default: "terse" });

  expect(await sut.read(project)).toEqual({ default: "terse" });
});

test("reads no settings when the project has no settings file", async () => {
  const { sut } = makeSUT();

  expect(await sut.read(project)).toEqual({});
});

function aSettingsFile(settings: object): void {
  mkdirSync(join(project, ".omp"), { recursive: true });
  writeFileSync(file, JSON.stringify(settings));
}

function makeSUT() {
  const sut = new NodeProjectSettings();
  trackForMemoryLeaks(sut, "NodeProjectSettings");
  return { sut };
}
