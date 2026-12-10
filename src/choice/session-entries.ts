import type { Choice } from "./choice.ts";

export const CHOICE_ENTRY = "omp-personality";

export interface SessionEntry {
  type: string;
  customType?: string;
  data?: unknown;
}

export function choiceOf(entries: readonly SessionEntry[]): Choice {
  return entries.findLast((entry) => entry.type === "custom" && entry.customType === CHOICE_ENTRY)?.data as Choice;
}
