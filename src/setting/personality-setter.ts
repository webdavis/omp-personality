import type { Change } from "../personality/change.ts";
import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { Scope } from "../personality/scope.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import type { ClearablePersonalityScope } from "./clearable-personality-scope.ts";
import type { PausablePersonalityScope } from "./pausable-personality-scope.ts";
import type { SettablePersonalityScope } from "./settable-personality-scope.ts";

export class PersonalitySetter {
  constructor(
    private readonly store: PersonalityStore,
    private readonly selector: PersonalitySelector,
    private readonly session: SettablePersonalityScope & PausablePersonalityScope,
    private readonly project: SettablePersonalityScope & ClearablePersonalityScope,
    private readonly user: SettablePersonalityScope & ClearablePersonalityScope,
  ) {}

  async choose(name: string, scope?: Scope): Promise<boolean> {
    if (!(await this.store.retrieve(name))) return false;
    return this.settable(scope).set(name);
  }

  async off(scope?: Scope): Promise<Change> {
    if (scope === "project") return this.project.clear();
    if (scope === "user") return this.user.clear();
    this.session.pause((await this.selector.select())?.name);
    return "changed";
  }

  async on(): Promise<string | undefined | false> {
    const previous = this.session.paused();
    if (previous === undefined) return undefined;
    if (!(await this.store.retrieve(previous))) return false;
    return this.session.resume();
  }

  private settable(scope: Scope | undefined): SettablePersonalityScope {
    if (scope === "project") return this.project;
    if (scope === "user") return this.user;
    return this.session;
  }
}
