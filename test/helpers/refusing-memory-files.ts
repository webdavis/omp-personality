import { MemoryFiles } from "./memory-files.ts";

export class RefusingMemoryFiles extends MemoryFiles {
  override async remove(): Promise<void> {
    throw Object.assign(new Error("permission denied"), { code: "EACCES" });
  }
}
