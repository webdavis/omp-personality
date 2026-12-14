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
    let text: string;
    try {
      text = this.reads.read(this.path);
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "unreadable file", path: this.path, reason: code ?? message });
      return [];
    }
    try {
      const prompts: unknown = JSON.parse(text);
      if (Array.isArray(prompts) && prompts.every((prompt) => typeof prompt === "string")) return prompts;
      throw new Error("the test prompts must be a list of text");
    } catch (error) {
      this.reporter.report({ kind: "malformed file", path: this.path, reason: (error as Error).message });
      return [];
    }
  }
}
