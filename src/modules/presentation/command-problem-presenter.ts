import type { CommandProblem } from "./command-problem.ts";
import type { CommandProblemOutput } from "./command-problem-output.ts";
import type { MessageView } from "./message-view.ts";
import { usageLineOf } from "./usage-line.ts";

export class CommandProblemPresenter implements CommandProblemOutput {
  constructor(private readonly view: MessageView) {}

  report(problem: CommandProblem): void {
    this.view.warn(`omp-personality: ${wordsOf(problem)} ${usageLineOf(problem.usage)}`);
  }
}

function wordsOf(problem: CommandProblem): string {
  switch (problem.kind) {
    case "unknown subcommand":
      return `there is no /personality ${problem.word}.`;
    case "scope not taken":
      return `${commandOf(problem.word)} takes no ${problem.flag}.`;
  }
}

function commandOf(word: string): string {
  return ["/personality", word].filter(Boolean).join(" ");
}
