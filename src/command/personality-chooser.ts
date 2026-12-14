import type { Scope } from "../personality/scope.ts";

export interface PersonalityChooser {
  choose(name: string, scope?: Scope): Promise<boolean>;
}
