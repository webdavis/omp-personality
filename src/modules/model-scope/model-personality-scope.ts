import type { PersonalityScope } from "../selection/personality-scope.ts";
import type { ScopeAnswer } from "../selection/scope-answer.ts";
import type { CurrentModel } from "./current-model.ts";
import type { ModelLists } from "./model-lists.ts";
import { matchesModel } from "./matches-model.ts";

export class ModelPersonalityScope implements PersonalityScope {
  constructor(
    private readonly lists: ModelLists,
    private readonly model: CurrentModel,
  ) {}

  async answer(): Promise<ScopeAnswer> {
    const model = this.model.current();
    if (model === undefined) return undefined;
    const claim = this.lists.claims().find(({ models }) => models.some((glob) => matchesModel(glob, model)));
    return claim && { name: claim.name };
  }
}
