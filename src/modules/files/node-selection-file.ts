import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { Change } from "../personality/change.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { Scope } from "../personality/scope.ts";
import type { SelectionFile } from "../saved-scope/selection-file.ts";
import type { FileReads } from "./file-reads.ts";
import type { FileWrites } from "./file-writes.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class NodeSelectionFile implements SelectionFile {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly scope: Scope,
    private readonly reads: FileReads,
    private readonly writes: FileWrites,
    private readonly reporter: ProblemReporter,
  ) {}

  async read(): Promise<string | undefined> {
    const path = join(this.folder(), "selected");
    try {
      return this.reads.read(path).trim() || undefined;
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      if (code !== "ENOENT") this.reporter.report({ kind: "unreadable file", path, reason: code ?? message });
      return undefined;
    }
  }

  async write(name: string): Promise<boolean> {
    const folder = this.folder();
    const path = join(folder, "selected");
    const temporary = `${path}.${randomUUID()}.tmp`;
    try {
      await this.writes.makeFolder(folder);
      await this.writes.write(temporary, `${name}\n`);
      await this.writes.rename(temporary, path);
      return true;
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "unwritable file", path, reason: code ?? message });
      if (code !== "EEXIST") await this.writes.remove(temporary).catch(() => undefined);
      return false;
    }
  }

  async remove(): Promise<Change> {
    const path = join(this.folder(), "selected");
    return this.writes.remove(path).then(
      (): Change => "changed",
      (error: NodeJS.ErrnoException): Change => {
        if (error.code === "ENOENT") return "unchanged";
        this.reporter.report({ kind: "unwritable file", path, reason: error.code ?? error.message });
        return "failed";
      },
    );
  }

  private folder(): string {
    return this.scope === "project" ? this.folders.project(this.currentFolder()) : this.folders.user();
  }
}
