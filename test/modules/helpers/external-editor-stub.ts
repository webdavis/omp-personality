import type { ExternalEditor } from "../../../src/modules/omp-ui/external-editor.ts";

export class ExternalEditorStub implements ExternalEditor {
  readonly opened: [string, string][] = [];
  command: string | undefined = "vim";
  exit: number | Error = 0;
  edits: (path: string) => void = () => {};

  getEditorCommand(): string | undefined {
    return this.command;
  }

  async openEditorOnPath(editorCmd: string, filePath: string): Promise<number> {
    this.opened.push([editorCmd, filePath]);
    this.edits(filePath);
    if (this.exit instanceof Error) throw this.exit;
    return this.exit;
  }
}
