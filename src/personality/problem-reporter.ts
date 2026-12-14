import type { Problem } from "./problem.ts";

export interface ProblemReporter {
  report(problem: Problem): void;
}
