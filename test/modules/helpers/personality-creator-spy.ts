import type { PersonalityCreator } from "../../../src/modules/command/personality-creator.ts";
import type { Scope } from "../../../src/modules/personality/scope.ts";

export class PersonalityCreatorSpy implements PersonalityCreator {
  readonly created: [string, Scope | undefined][] = [];
  asks = false;

  async create(name: string, scope: Scope | undefined): Promise<boolean> {
    this.created.push([name, scope]);
    return this.asks;
  }
}
