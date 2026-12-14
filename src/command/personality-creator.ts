import type { Scope } from "../personality/scope.ts";

export interface PersonalityCreator {
  create(name: string, scope: Scope | undefined): Promise<boolean>;
}
