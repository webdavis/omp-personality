import type { PersonalityStore } from "../selection/personality-store.ts";
import type { SettablePersonalityScope } from "./settable-personality-scope.ts";

export class PersonalitySetter {
  constructor(
    private readonly store: PersonalityStore,
    private readonly session: SettablePersonalityScope,
  ) {}

  async choose(name: string): Promise<boolean> {
    this.session.set(name);
    return true;
  }
}
