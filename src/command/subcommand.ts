import type { Fallback } from "./fallback.ts";

export interface Subcommand extends Fallback {
  readonly word: string;
}
