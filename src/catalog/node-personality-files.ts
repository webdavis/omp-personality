import { constants } from "node:fs";
import { copyFile, mkdir, readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { Problem } from "../notices/notice.ts";
import type { PersonalityFile } from "./personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "./personality-files.ts";

export class NodePersonalityFiles implements PersonalityFiles {
  async read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: Problem[] }> {
    const files: PersonalityFile[] = [];
    const problems: Problem[] = [];
    for (const { path, source } of folders)
      for (const name of await markdownNamesIn(path, problems)) {
        const file = join(path, name);
        await readFile(file, "utf8").then(
          (text) => files.push({ path: file, source, text }),
          (error: NodeJS.ErrnoException) =>
            problems.push({ kind: "unreadable file", path: file, reason: error.code ?? error.message }),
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

async function markdownNamesIn(folder: string, problems: Problem[]): Promise<string[]> {
  const names = await readdir(folder).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT")
      problems.push({ kind: "unreadable folder", path: folder, reason: error.code ?? error.message });
    return [];
  });
  return names.filter((name) => name.endsWith(".md")).sort();
}
