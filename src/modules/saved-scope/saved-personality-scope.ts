import type { PersonalityScope } from "../selection/personality-scope.ts";
import type { ScopeAnswer } from "../selection/scope-answer.ts";
import type { SelectionFile } from "./selection-file.ts";

export class SavedPersonalityScope implements PersonalityScope {
  constructor(private readonly file: SelectionFile) {}

  async answer(): Promise<ScopeAnswer> {
    const name = await this.file.read();
    return name === undefined ? undefined : { name };
  }
}
