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
    if (!command) return { problem: "omp-personality: set $VISUAL or $EDITOR to the editor to open personalities in." };
    const exitCode = await this.currentUI().custom<number | undefined>((host, _theme, _keybindings, done) => {
      void host.suspend(() => this.openOnPath(command, path)).then(done);
      return { render: () => [] };
    });
    if (exitCode === undefined) return { problem: "omp-personality: omp has no screen here to open an editor on." };
    if (exitCode === 0) return { opened: true };
    return {
      problem: `omp-personality: the editor exited with code ${exitCode}, and ${path} keeps whatever it saved.`,
    };
  }
}
