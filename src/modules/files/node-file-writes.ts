import { mkdir, writeFile } from "node:fs/promises";
import type { FileWrites } from "./file-writes.ts";

export class NodeFileWrites implements FileWrites {
  async makeFolder(path: string): Promise<void> {
    await mkdir(path, { recursive: true });
  }

  write(path: string, text: string): Promise<void> {
    return writeFile(path, text);
  }
}
