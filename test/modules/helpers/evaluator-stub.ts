import type { EvalListener } from "../../../src/eval/eval-listener.ts";
import type { EvalOutcome } from "../../../src/eval/eval-outcome.ts";
import type { Evaluator } from "../../../src/eval/evaluator.ts";

export class EvaluatorStub implements Evaluator {
  readonly runs: [string, number, EvalListener][] = [];

  constructor(
    private readonly prompts: number,
    private readonly outcome: EvalOutcome,
  ) {}

  size(): number {
    return this.prompts;
  }

  async run(name: string, limit: number, listener: EvalListener): Promise<EvalOutcome> {
    this.runs.push([name, limit, listener]);
    return this.outcome;
  }
}
