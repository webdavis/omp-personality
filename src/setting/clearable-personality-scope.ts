import type { Change } from "../personality/change.ts";

export interface ClearablePersonalityScope {
  clear(): Promise<Change>;
}
