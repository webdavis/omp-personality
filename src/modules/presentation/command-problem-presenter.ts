import type { CommandProblem } from "./command-problem.ts";
import type { CommandProblemOutput } from "./command-problem-output.ts";
import type { MessageView } from "./message-view.ts";
import { usageLineOf } from "./usage-line.ts";

export class CommandProblemPresenter implements CommandProblemOutput {
  constructor(private readonly view: MessageView) {}

  report(problem: CommandProblem): void {
    this.view.warn(`omp-personality: there is no /personality ${problem.word}. ${usageLineOf(problem.usage)}`);
  }
}
