import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { SettingsStore } from "./settings-store.ts";

export class NodeProjectSettings implements SettingsStore {
  async read(cwd: string): Promise<Record<string, unknown>> {
    return JSON.parse(await readFile(fileIn(cwd), "utf8"));
  }
}

function fileIn(cwd: string): string {
  return join(cwd, ".omp", "omp-personality.json");
}
