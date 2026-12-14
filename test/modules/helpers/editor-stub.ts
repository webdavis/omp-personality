import type { Editor } from "../../../src/modules/command/editor.ts";

export class EditorStub implements Editor {
  readonly opened: string[] = [];

  constructor(private readonly closes = true) {}

  async open(path: string): Promise<boolean> {
    this.opened.push(path);
    return this.closes;
  }
}
