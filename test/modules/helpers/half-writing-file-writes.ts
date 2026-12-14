import { writeFile } from "node:fs/promises";
import { NodeFileWrites } from "../../../src/modules/files/node-file-writes.ts";

export class HalfWritingFileWrites extends NodeFileWrites {
  override async write(path: string, text: string): Promise<void> {
    await writeFile(path, text.slice(0, text.length / 2));
    throw Object.assign(new Error("no space left on device"), { code: "ENOSPC" });
  }
}
