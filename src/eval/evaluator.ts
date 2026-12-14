import type { EvalListener } from "./eval-listener.ts";
import type { EvalOutcome } from "./eval-outcome.ts";

export interface Evaluator {
  size(): number;
  run(name: string, limit: number | undefined, listener: EvalListener): Promise<EvalOutcome>;
}
