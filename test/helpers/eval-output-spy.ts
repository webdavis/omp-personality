import type { EvalOutcome } from "../../src/eval/eval-outcome.ts";
import type { EvalOutput } from "../../src/presentation/eval-output.ts";

export class EvalOutputSpy implements EvalOutput {
  readonly messages: unknown[] = [];

  starting(name: string, model: string, judge: string, prompts: number): void {
    this.messages.push({ starting: name, model, judge, prompts });
  }

  report(outcome: EvalOutcome): void {
    this.messages.push({ report: outcome });
  }

  unknown(name: string, names: readonly string[]): void {
    this.messages.push({ unknown: name, names });
  }
}
