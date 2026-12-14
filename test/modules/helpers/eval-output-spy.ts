import type { EvalOutcome } from "../../../src/eval/eval-outcome.ts";
import type { EvalOutput } from "../../../src/presentation/eval-output.ts";

export class EvalOutputSpy implements EvalOutput {
  readonly messages: unknown[] = [];

  starting(name: string, model: string, calls: number): void {
    this.messages.push({ starting: name, model, calls });
  }

  report(outcome: EvalOutcome): void {
    this.messages.push({ report: outcome });
  }

  unknown(name: string, names: readonly string[]): void {
    this.messages.push({ unknown: name, names });
  }

  badLimit(most: number): void {
    this.messages.push({ badLimit: most });
  }
}
