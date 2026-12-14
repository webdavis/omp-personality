import type { Scope } from "./scope.ts";

export interface ScopeFlag {
  flag: string;
  scope: Scope;
  hint: string;
}
