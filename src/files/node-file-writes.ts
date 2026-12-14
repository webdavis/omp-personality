import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import type { FileWrites } from "./file-writes.ts";

export class NodeFileWrites implements FileWrites {
  async makeFolder(path: string): Promise<void> {
    await mkdir(path, { recursive: true });
  }

  write(path: string, text: string): Promise<void> {
    return writeFile(path, text, { flag: "wx" });
  }

  rename(from: string, to: string): Promise<void> {
    return rename(from, to);
  }

  remove(path: string): Promise<void> {
    return rm(path);
  }
}
