import type { Scope } from "../personality/scope.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { ClearablePersonalityScope } from "./clearable-personality-scope.ts";
import type { PausablePersonalityScope } from "./pausable-personality-scope.ts";
import type { SettablePersonalityScope } from "./settable-personality-scope.ts";

export class PersonalitySetter {
  constructor(
    private readonly store: PersonalityStore,
    private readonly session: SettablePersonalityScope & PausablePersonalityScope,
    private readonly project: SettablePersonalityScope & ClearablePersonalityScope,
    private readonly user: SettablePersonalityScope & ClearablePersonalityScope,
  ) {}

  async choose(name: string, scope?: Scope): Promise<boolean> {
    if (!(await this.store.retrieve(name))) return false;
    return (scope === "project" ? this.project : this.session).set(name);
  }
}
