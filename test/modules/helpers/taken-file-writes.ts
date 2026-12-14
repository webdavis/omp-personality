import { NodeFileWrites } from "../../../src/modules/files/node-file-writes.ts";

export class TakenFileWrites extends NodeFileWrites {
  readonly removed: string[] = [];

  override async write(): Promise<void> {
    throw Object.assign(new Error("file already exists"), { code: "EEXIST" });
  }

  override async remove(path: string): Promise<void> {
    this.removed.push(path);
    await super.remove(path);
  }
}
