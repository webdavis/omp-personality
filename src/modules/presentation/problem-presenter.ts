import type { Problem } from "../personality/problem.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { MessageView } from "./message-view.ts";

export class ProblemPresenter implements ProblemReporter {
  constructor(private readonly view: MessageView) {}

  report(problem: Problem): void {
    this.view.warn(`omp-personality: ${wordsOf(problem)}`);
  }
}

function wordsOf(problem: Problem): string {
  switch (problem.kind) {
    case "no personality part":
      return `omp's prompt has no personality to swap, so ${problem.name} cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default`;
    case "unreadable file":
      return `${problem.path} cannot be read, so it is skipped: ${problem.reason}`;
    case "unreadable folder":
      return `${problem.path} cannot be read, so its personalities are skipped: ${problem.reason}`;
    case "invalid name":
      return `"${problem.name}" is no valid personality name, so it is skipped. A name is lowercase letters, digits and dashes, and starts with a letter or digit.`;
    case "missing name":
      return `there is no personality named "${problem.name}", so it is skipped.`;
    case "unwritable file":
      return `${problem.path} cannot be written, so nothing changes: ${problem.reason}`;
    case "unknown colour":
      return `statusColor ${problem.colour} is no colour in omp's theme, so the chip is drawn in accent.`;
    case "uncopied personality":
      return `${problem.path} cannot be copied to your folder, so the editor does not open: ${problem.reason}`;
    case "no editor":
      return "set $VISUAL or $EDITOR to the editor to open personalities in.";
    case "no screen":
      return "omp has no screen here to open an editor on.";
    case "editor not started":
      return `the editor cannot start, so ${problem.path} does not open: ${problem.reason}`;
    case "editor failed":
      return `the editor exited with code ${problem.exitCode}, and ${problem.path} keeps whatever it saved.`;
    case "malformed file":
      return `${problem.path} is malformed, so it is skipped: ${problem.reason}`;
  }
}
