import type { Change } from "../../../src/modules/personality/change.ts";
import type { SelectionFile } from "../../../src/modules/saved-scope/selection-file.ts";

export class SelectionFileStub implements SelectionFile {
  readonly written: string[] = [];

  constructor(
    private readonly name: string | undefined,
    private readonly removal: Change = "changed",
  ) {}

  async read(): Promise<string | undefined> {
    return this.name;
  }

  async write(name: string): Promise<boolean> {
    this.written.push(name);
    return true;
  }

  async remove(): Promise<Change> {
    return this.removal;
  }
}
