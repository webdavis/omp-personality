import type { Editor, Opened } from "../../src/command/editor.ts";

export class EditorSpy implements Editor {
  opened: Opened = { opened: true };

  constructor(private readonly log: object[]) {}

  async open(path: string): Promise<Opened> {
    this.log.push({ open: path });
    return this.opened;
  }
}
