import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { Scope } from "../personality/scope.ts";
import type { SelectionFile } from "../saved-scope/selection-file.ts";
import type { FileWrites } from "./file-writes.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class NodeSelectionFile implements SelectionFile {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly scope: Scope,
    private readonly writes: FileWrites,
    private readonly reporter: ProblemReporter,
  ) {}

  async read(): Promise<string | undefined> {
    const path = join(this.folder(), "selected");
    const text = await readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT")
        this.reporter.report({ kind: "unreadable file", path, reason: error.code ?? error.message });
      return undefined;
    });
    return text?.trim() || undefined;
  }

  async write(name: string): Promise<boolean> {
    await this.writes.makeFolder(this.folder());
    await this.writes.write(join(this.folder(), "selected"), `${name}\n`);
    return true;
  }

  private folder(): string {
    return this.scope === "project" ? this.folders.project(this.currentFolder()) : this.folders.user();
  }
}
