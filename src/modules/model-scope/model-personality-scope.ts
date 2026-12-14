import type { PersonalityScope } from "../selection/personality-scope.ts";
import type { ScopeAnswer } from "../selection/scope-answer.ts";
import type { CurrentModel } from "./current-model.ts";
import type { ModelLists } from "./model-lists.ts";

export class ModelPersonalityScope implements PersonalityScope {
  constructor(
    private readonly lists: ModelLists,
    private readonly model: CurrentModel,
  ) {}

  async answer(): Promise<ScopeAnswer> {
    const model = this.model.current();
    const claim = this.lists.claims().find(({ models }) => models.includes(model!));
    return claim && { name: claim.name };
  }
}
