import type { Problem } from "../../../src/modules/personality/problem.ts";
import type { ProblemReporter } from "../../../src/modules/personality/problem-reporter.ts";

export class ProblemReporterSpy implements ProblemReporter {
  readonly problems: Problem[] = [];

  report(problem: Problem): void {
    this.problems.push(problem);
  }
}
