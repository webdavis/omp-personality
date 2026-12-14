import type { MessageView } from "./message-view.ts";
import type { Summary } from "./summary.ts";
import type { SummaryOutput } from "./summary-output.ts";
import { usageLineOf } from "./usage-line.ts";

export class SummaryPresenter implements SummaryOutput {
  constructor(private readonly view: MessageView) {}

  summarize({ inUse, names, usage }: Summary): void {
    this.view.info(
      `omp-personality: ${inUse ?? "omp's own personality"} is in use. Personalities: ${names.join(", ")}. ${usageLineOf(usage)}`,
    );
  }
}
