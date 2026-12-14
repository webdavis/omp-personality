import type { Editor } from "../command/editor.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { ExternalEditor } from "./external-editor.ts";

export class OmpEditor implements Editor {
  constructor(
    private readonly context: OmpContext,
    private readonly editor: ExternalEditor,
    private readonly reporter: ProblemReporter,
  ) {}

  async open(path: string): Promise<boolean> {
    const command = this.editor.getEditorCommand()!;
    const exitCode = await this.context.current().ui.custom<number>((host, _theme, _keybindings, done) => {
      void host.suspend(() => this.editor.openEditorOnPath(command, path)).then(done);
      return { render: () => [] };
    });
    if (exitCode === 0) return true;
    this.reporter.report({ kind: "editor failed", path, exitCode });
    return false;
  }
}
