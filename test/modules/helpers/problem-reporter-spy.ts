import type { Problem } from "../../../src/personality/problem.ts";
import type { ProblemReporter } from "../../../src/personality/problem-reporter.ts";

export class ProblemReporterSpy implements ProblemReporter {
  readonly problems: Problem[] = [];

  report(problem: Problem): void {
    this.problems.push(problem);
  }
}
