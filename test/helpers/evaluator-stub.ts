import type { EvalListener } from "../../src/eval/eval-listener.ts";
import type { EvalOutcome } from "../../src/eval/eval-outcome.ts";
import type { Evaluator } from "../../src/eval/evaluator.ts";

export class EvaluatorStub implements Evaluator {
  readonly runs: [string, number | undefined, EvalListener][] = [];

  constructor(private readonly outcome: EvalOutcome) {}

  async run(name: string, limit: number | undefined, listener: EvalListener): Promise<EvalOutcome> {
    this.runs.push([name, limit, listener]);
    return this.outcome;
  }
}
