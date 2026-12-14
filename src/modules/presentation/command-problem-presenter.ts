import type { CommandProblem } from "./command-problem.ts";
import type { CommandProblemOutput } from "./command-problem-output.ts";
import { commandOf } from "./command-words.ts";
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
    case "scope not taken":
      return `${commandOf(problem.word)} takes no ${problem.flag}.`;
    case "both scopes":
      return `use one of ${problem.flags.join(" or ")}, not both.`;
    case "words not taken":
      return `${commandOf(problem.word)} takes no ${problem.words.join(" ")}.`;
  }
}
