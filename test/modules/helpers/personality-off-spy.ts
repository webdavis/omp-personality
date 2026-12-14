import type { PersonalityOff } from "../../../src/command/personality-off.ts";
import type { Change } from "../../../src/personality/change.ts";
import type { Scope } from "../../../src/personality/scope.ts";

export class PersonalityOffSpy implements PersonalityOff {
  readonly scopes: (Scope | undefined)[] = [];

  constructor(private readonly change: Change = "changed") {}

  async off(scope?: Scope): Promise<Change> {
    this.scopes.push(scope);
    return this.change;
  }
}
