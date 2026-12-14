import type { Summary } from "../../../src/presentation/summary.ts";
import type { SummaryOutput } from "../../../src/presentation/summary-output.ts";

export class SummaryOutputSpy implements SummaryOutput {
  readonly summaries: Summary[] = [];

  summarize(summary: Summary): void {
    this.summaries.push(summary);
  }
}
