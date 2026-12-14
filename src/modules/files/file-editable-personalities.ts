import { basename, dirname, join } from "node:path";
import type { EditablePersonalities } from "../command/editable-personalities.ts";
import type { ListedPersonality } from "../command/listed-personality.ts";
import type { Scope } from "../personality/scope.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { FileReads } from "./file-reads.ts";
import type { FileWrites } from "./file-writes.ts";
import type { FrontmatterParser } from "./frontmatter-parser.ts";
import { PersonalityFiles } from "./personality-files.ts";
import type { PersonalityFolders } from "./personality-folders.ts";

export class FileEditablePersonalities implements EditablePersonalities {
  constructor(
    private readonly currentFolder: () => string,
    private readonly folders: PersonalityFolders,
    private readonly reads: FileReads,
    private readonly writes: FileWrites,
    private readonly parser: FrontmatterParser,
    private readonly reporter: ProblemReporter,
  ) {}

  async editablePath(listed: ListedPersonality): Promise<string | undefined> {
    if (listed.place !== "shipped") return listed.path;
    const folder = this.folders.user();
    const copy = join(folder, basename(listed.path));
    try {
      await this.writes.makeFolder(folder);
      await this.writes.write(copy, this.reads.read(listed.path));
      return copy;
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "uncopied personality", path: listed.path, reason: code ?? message });
      await this.writes.remove(copy).catch(() => {});
      return undefined;
    }
  }

  async create(name: string, scope: Scope | undefined, text: string): Promise<string | undefined> {
    const folder = scope === "project" ? this.folders.project(this.currentFolder()) : this.folders.user();
    const path = join(folder, `${name}.md`);
    try {
      await this.writes.makeFolder(folder);
      await this.writes.write(path, text);
      return path;
    } catch (error) {
      const { code, message } = error as NodeJS.ErrnoException;
      this.reporter.report({ kind: "unwritable file", path, reason: code ?? message });
      await this.writes.remove(path).catch(() => {});
      return undefined;
    }
  }

  async remove(path: string): Promise<void> {
    await this.writes.remove(path);
  }

  untouched(path: string, template: string): boolean {
    const text = this.reads.read(path);
    return text === template || text.trim() === "";
  }

  check(path: string): boolean {
    const read = new PersonalityFiles(this.reads, this.parser).read(dirname(path), basename(path, ".md"));
    if ("missing" in read) this.reporter.report({ kind: "unreadable file", path, reason: "ENOENT" });
    if ("problem" in read) this.reporter.report(read.problem);
    return "file" in read;
  }
}
