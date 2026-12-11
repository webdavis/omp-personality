import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { getEditorCommand, openEditorOnPath } from "@oh-my-pi/pi-coding-agent/utils/external-editor";
import type { Editor, Opened } from "./editor.ts";

type EditorUI = Pick<ExtensionUIContext, "custom">;

export class OmpEditor implements Editor {
  constructor(
    private readonly currentUI: () => EditorUI,
    private readonly editorCommand: typeof getEditorCommand,
    private readonly openOnPath: typeof openEditorOnPath,
  ) {}

  async open(path: string): Promise<Opened> {
    const command = this.editorCommand();
    if (!command) return { problem: { kind: "no editor" } };
    const exitCode = await this.currentUI().custom<number | undefined>((host, _theme, _keybindings, done) => {
      void host.suspend(() => this.openOnPath(command, path)).then(done);
      return { render: () => [] };
    });
    if (exitCode === undefined) return { problem: { kind: "no screen" } };
    if (exitCode === 0) return { opened: true };
    return { problem: { kind: "editor failed", path, exitCode } };
  }
}
