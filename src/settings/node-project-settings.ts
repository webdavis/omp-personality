import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { SettingsStore } from "./settings-store.ts";

export class NodeProjectSettings implements SettingsStore {
  async read(cwd: string): Promise<Record<string, unknown>> {
    const text = await readFile(fileIn(cwd), "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "{}";
      throw error;
    });
    return JSON.parse(text);
  }
}

function fileIn(cwd: string): string {
  return join(cwd, ".omp", "omp-personality.json");
}
