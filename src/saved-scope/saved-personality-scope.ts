import type { PersonalityScope } from "../selection/personality-scope.ts";
import type { ScopeAnswer } from "../selection/scope-answer.ts";
import type { Change } from "../personality/change.ts";
import type { ClearablePersonalityScope } from "../setting/clearable-personality-scope.ts";
import type { SettablePersonalityScope } from "../setting/settable-personality-scope.ts";
import type { SelectionFile } from "./selection-file.ts";

export class SavedPersonalityScope implements PersonalityScope, SettablePersonalityScope, ClearablePersonalityScope {
  constructor(private readonly file: SelectionFile) {}

  async answer(): Promise<ScopeAnswer> {
    const name = await this.file.read();
    return name === undefined ? undefined : { name };
  }

  set(name: string): Promise<boolean> {
    return this.file.write(name);
  }

  clear(): Promise<Change> {
    return this.file.remove();
  }
}
