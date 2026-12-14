import { MemoryFiles } from "./memory-files.ts";

export class HalfWritingMemoryFiles extends MemoryFiles {
  override async write(path: string, text: string): Promise<void> {
    this.texts.set(path, text.slice(0, text.length / 2));
    throw Object.assign(new Error("no space left on device"), { code: "ENOSPC" });
  }
}
