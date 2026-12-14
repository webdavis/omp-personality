import type { TestPrompts } from "../eval/test-prompts.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FileReads } from "./file-reads.ts";

export class FileTestPrompts implements TestPrompts {
  constructor(
    private readonly path: string,
    private readonly reads: FileReads,
    private readonly reporter: ProblemReporter,
  ) {}

  list(): string[] {
    return JSON.parse(this.reads.read(this.path));
  }
}
