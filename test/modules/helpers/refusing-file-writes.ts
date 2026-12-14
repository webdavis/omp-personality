import { NodeFileWrites } from "../../../src/modules/files/node-file-writes.ts";

export class RefusingFileWrites extends NodeFileWrites {
  override async remove(): Promise<void> {
    throw Object.assign(new Error("permission denied"), { code: "EACCES" });
  }
}
