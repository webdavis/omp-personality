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
    if (!this.context.current().hasUI) {
      this.reporter.report({ kind: "no screen" });
      return false;
    }
    const command = this.editor.getEditorCommand();
    if (command === undefined) {
      this.reporter.report({ kind: "no editor" });
      return false;
    }
    const ended = await this.context.current().ui.custom<number | Error>((host, _theme, _keybindings, done) => {
      void host.suspend(() => this.editor.openEditorOnPath(command, path)).then(done, done);
      return { render: () => [] };
    });
    if (ended instanceof Error) {
      const { code, message } = ended as NodeJS.ErrnoException;
      this.reporter.report({ kind: "editor not started", path, reason: code ?? message });
      return false;
    }
    const exitCode = ended;
    if (exitCode === 0) return true;
    this.reporter.report({ kind: "editor failed", path, exitCode });
    return false;
  }
}
