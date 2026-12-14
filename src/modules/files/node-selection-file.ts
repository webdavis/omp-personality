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
    return (await readFile(join(this.folder, "selected"), "utf8")).trim();
  }
}
