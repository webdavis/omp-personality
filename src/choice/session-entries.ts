import type { Choice } from "./choice.ts";

export const CHOICE_ENTRY = "omp-personality";

export interface SessionEntry {
  type: string;
  customType?: string;
  data?: unknown;
}

export function choiceOf(entries: readonly SessionEntry[]): Choice {
  return entries.findLast(
    (entry) => entry.type === "custom" && entry.customType === CHOICE_ENTRY && isChoice(entry.data),
  )?.data as Choice;
}

function isChoice(data: unknown): boolean {
  const { name, off, previous } = (data ?? {}) as Record<string, unknown>;
  if (typeof data !== "object") return false;
  if (off === true) return previous === undefined || typeof previous === "string";
  return typeof name === "string";
}
