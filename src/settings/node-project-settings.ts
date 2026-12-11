import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { SettingsStore } from "./settings-store.ts";

export class NodeProjectSettings implements SettingsStore {
  where(cwd: string): string {
    return fileIn(cwd);
  }

  async read(cwd: string): Promise<Record<string, unknown>> {
    const text = await readFile(fileIn(cwd), "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "{}";
      throw error;
    });
    return JSON.parse(text);
  }

  async write(cwd: string, name: string, value: unknown): Promise<void> {
    const settings = { ...(await this.read(cwd)), [name]: value };
    await mkdir(dirname(fileIn(cwd)), { recursive: true });
    await writeFile(fileIn(cwd), `${JSON.stringify(settings, null, 2)}\n`);
  }
}

function fileIn(cwd: string): string {
  return join(cwd, ".omp", "omp-personality.json");
}
