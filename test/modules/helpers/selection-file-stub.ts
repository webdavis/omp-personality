import type { Change } from "../../../src/modules/personality/change.ts";
import type { SelectionFile } from "../../../src/modules/saved-scope/selection-file.ts";

export class SelectionFileStub implements SelectionFile {
  constructor(private readonly name: string | undefined) {}

  async read(): Promise<string | undefined> {
    return this.name;
  }

  async write(): Promise<boolean> {
    return true;
  }

  async remove(): Promise<Change> {
    return "changed";
  }
}
