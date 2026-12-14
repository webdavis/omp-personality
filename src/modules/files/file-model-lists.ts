import { join } from "node:path";
import type { ModelClaim } from "../model-scope/model-claim.ts";
import type { ModelLists } from "../model-scope/model-lists.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { Scope } from "../personality/scope.ts";
import type { FileReads } from "./file-reads.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class FileModelLists implements ModelLists {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly scope: Scope,
    private readonly reads: FileReads,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  claims(): ModelClaim[] {
    const folder = this.scope === "project" ? this.folders.project(this.currentFolder()) : this.folders.user();
    return this.namesIn(folder)
      .filter((file) => file.endsWith(".md"))
      .flatMap((file) => {
        const path = join(folder, file);
        const text = this.textOf(path);
        if (text === undefined) return [];
        try {
          const models = modelsOf(this.parser.parse(text).fields);
          const name = file.slice(0, -".md".length);
          return models === undefined || this.shadowed(name) ? [] : [{ name, models }];
        } catch (error) {
          this.reporter.report({ kind: "malformed file", path, reason: (error as Error).message });
          return [];
        }
      });
  }

  private shadowed(name: string): boolean {
    if (this.scope !== "user") return false;
    try {
      this.parser.parse(this.reads.read(join(this.folders.project(this.currentFolder()), `${name}.md`)));
      return true;
    } catch {
      return false;
    }
  }

  private textOf(path: string): string | undefined {
    try {
      return this.reads.read(path);
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "unreadable file", path, reason: code ?? message });
      return undefined;
    }
  }

  private namesIn(folder: string): string[] {
    try {
      return this.reads.list(folder);
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      if (code !== "ENOENT") this.reporter.report({ kind: "unreadable folder", path: folder, reason: code ?? message });
      return [];
    }
  }
}

function modelsOf({ models }: Record<string, unknown>): string[] | undefined {
  if (models === undefined) return undefined;
  if (Array.isArray(models) && models.every((model) => typeof model === "string")) return models;
  throw new Error("models must be a list of model ids");
}
