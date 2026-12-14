import type { ConnectProblem } from "./connect-problem.ts";
import type { EvalResult } from "./eval-result.ts";

export type EvalOutcome =
  | EvalResult
  | ConnectProblem
  | { problem: "unavailable" }
  | { problem: "bad limit"; most: number }
  | { problem: "no prompts" };
