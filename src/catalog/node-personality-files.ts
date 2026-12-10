import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { PersonalityFile } from "./personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "./personality-files.ts";

export class NodePersonalityFiles implements PersonalityFiles {
  async read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: string[] }> {
    const files: PersonalityFile[] = [];
    for (const { path, source } of folders)
      for (const name of (await readdir(path)).filter((name) => name.endsWith(".md")).sort()) {
        const file = join(path, name);
        files.push({ path: file, source, text: await readFile(file, "utf8") });
      }
    return { files, problems: [] };
  }
}
