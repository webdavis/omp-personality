export class ExternalEditorSpy {
  readonly messages: [string, string][] = [];

  getEditorCommand = (): string | undefined => "nvim";

  openEditorOnPath = async (command: string, path: string): Promise<number> => {
    this.messages.push([command, path]);
    return 0;
  };
}
