import type { Completion } from "./completion.ts";
import type { SubcommandInput } from "./subcommand-input.ts";

export interface Fallback {
  readonly takesScope: boolean;
  readonly takesName?: boolean;
  readonly options?: readonly string[];
  run(input: SubcommandInput): Promise<void>;
  completions?(): Completion[];
}
