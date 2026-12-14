import type { ScopeFlag } from "./scope-flag.ts";

export interface ReadLine {
  words: string[];
  flag: ScopeFlag | undefined;
}
