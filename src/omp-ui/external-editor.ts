export interface ExternalEditor {
  getEditorCommand(): string | undefined;
  openEditorOnPath(editorCmd: string, filePath: string): Promise<number>;
}
