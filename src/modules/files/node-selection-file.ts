import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { SelectionFile } from "../saved-scope/selection-file.ts";

export class NodeSelectionFile implements SelectionFile {
  constructor(
    private readonly folder: string,
    private readonly reporter: ProblemReporter,
  ) {}

  async read(): Promise<string | undefined> {
    const path = join(this.folder, "selected");
    const text = await readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT")
        this.reporter.report({ kind: "unreadable file", path, reason: error.code ?? error.message });
      return undefined;
    });
    return text?.trim() || undefined;
  }
}
