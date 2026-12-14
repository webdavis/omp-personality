import type { PersonalityChooser } from "../../../src/modules/command/personality-chooser.ts";
import type { Scope } from "../../../src/modules/personality/scope.ts";

export class PersonalityChooserSpy implements PersonalityChooser {
  readonly names: string[] = [];
  readonly scopes: (Scope | undefined)[] = [];

  constructor(private readonly choosing = true) {}

  async choose(name: string, scope?: Scope): Promise<boolean> {
    this.names.push(name);
    this.scopes.push(scope);
    return this.choosing;
  }
}
