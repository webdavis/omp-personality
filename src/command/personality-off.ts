import type { Change } from "../personality/change.ts";
import type { Scope } from "../personality/scope.ts";

export interface PersonalityOff {
  off(scope?: Scope): Promise<Change>;
}
