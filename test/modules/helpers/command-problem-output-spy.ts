import type { CommandProblem } from "../../../src/modules/presentation/command-problem.ts";
import type { CommandProblemOutput } from "../../../src/modules/presentation/command-problem-output.ts";

export class CommandProblemOutputSpy implements CommandProblemOutput {
  readonly problems: CommandProblem[] = [];

  report(problem: CommandProblem): void {
    this.problems.push(problem);
  }
}
