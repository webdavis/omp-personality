import type { EvalListener } from "../eval/eval-listener.ts";
import type { EvalOutcome } from "../eval/eval-outcome.ts";

export interface EvalOutput extends EvalListener {
  report(outcome: EvalOutcome): void;
  unknown(name: string, names: readonly string[]): void;
  badLimit(most: number): void;
}
