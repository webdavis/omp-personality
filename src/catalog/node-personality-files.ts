import { constants } from "node:fs";
import { copyFile, mkdir, readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { PersonalityFile } from "./personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "./personality-files.ts";

export class NodePersonalityFiles implements PersonalityFiles {
  async read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: string[] }> {
    const files: PersonalityFile[] = [];
    const problems: string[] = [];
    for (const { path, source } of folders)
      for (const name of await markdownNamesIn(path, problems)) {
        const file = join(path, name);
        await readFile(file, "utf8").then(
          (text) => files.push({ path: file, source, text }),
          (error: NodeJS.ErrnoException) =>
            problems.push(`omp-personality: ${file} cannot be read, so it is skipped: ${error.code ?? error.message}`),
        );
      }
    return { files, problems };
  }

  async copy(path: string, folder: string): Promise<string> {
    const copy = join(folder, basename(path));
    await mkdir(folder, { recursive: true });
    await copyFile(path, copy, constants.COPYFILE_EXCL).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "EEXIST") throw error;
    });
    return copy;
  }
}

async function markdownNamesIn(folder: string, problems: string[]): Promise<string[]> {
  const names = await readdir(folder).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT")
      problems.push(
        `omp-personality: ${folder} cannot be read, so its personalities are skipped: ${error.code ?? error.message}`,
      );
    return [];
  });
  return names.filter((name) => name.endsWith(".md")).sort();
}
