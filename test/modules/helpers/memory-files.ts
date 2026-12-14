import { basename, dirname } from "node:path";
import type { FileReads } from "../../../src/modules/files/file-reads.ts";
import type { FileWrites } from "../../../src/modules/files/file-writes.ts";
import { RejectedFile } from "../../../src/modules/files/rejected-file.ts";

export class MemoryFiles implements FileReads, FileWrites {
  readonly texts = new Map<string, string>();
  readonly unreadable = new Map<string, string>();
  readonly rejected = new Set<string>();

  read(path: string): string {
    if (this.rejected.has(path)) throw new RejectedFile(`${path} is rejected`);
    const code = this.unreadable.get(path);
    if (code) throw Object.assign(new Error(`${code}: ${path}`), { code });
    const text = this.texts.get(path);
    if (text === undefined) throw missing(path);
    return text;
  }

  list(folder: string): string[] {
    const code = this.unreadable.get(folder);
    if (code) throw Object.assign(new Error(`${code}: ${folder}`), { code });
    const names = [...this.texts.keys(), ...this.unreadable.keys()]
      .filter((path) => dirname(path) === folder)
      .map((path) => basename(path));
    if (names.length === 0) throw missing(folder);
    return names;
  }

  async makeFolder(): Promise<void> {}

  async write(path: string, text: string): Promise<void> {
    if (this.texts.has(path))
      throw Object.assign(new Error(`EEXIST: file already exists, ${path}`), { code: "EEXIST" });
    this.texts.set(path, text);
  }

  async rename(from: string, to: string): Promise<void> {
    const text = this.read(from);
    this.texts.delete(from);
    this.texts.set(to, text);
  }

  async remove(path: string): Promise<void> {
    if (!this.texts.delete(path)) throw missing(path);
  }
}

function missing(path: string): Error {
  return Object.assign(new Error(`ENOENT: no such file or directory, ${path}`), { code: "ENOENT" });
}
