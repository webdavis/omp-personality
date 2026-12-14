import { MemoryFiles } from "./memory-files.ts";

export class TakenMemoryFiles extends MemoryFiles {
  readonly removed: string[] = [];

  override async write(): Promise<void> {
    throw Object.assign(new Error("file already exists"), { code: "EEXIST" });
  }

  override async remove(path: string): Promise<void> {
    this.removed.push(path);
    await super.remove(path);
  }
}
