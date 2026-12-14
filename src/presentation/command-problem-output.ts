import type { CommandProblem } from "./command-problem.ts";

export interface CommandProblemOutput {
  report(problem: CommandProblem): void;
}
