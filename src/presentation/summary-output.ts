import type { Summary } from "./summary.ts";

export interface SummaryOutput {
  summarize(summary: Summary): void;
}
