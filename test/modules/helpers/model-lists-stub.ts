import type { ModelClaim } from "../../../src/modules/model-scope/model-claim.ts";
import type { ModelLists } from "../../../src/modules/model-scope/model-lists.ts";

export class ModelListsStub implements ModelLists {
  constructor(private readonly listed: ModelClaim[]) {}

  claims(): ModelClaim[] {
    return this.listed;
  }
}
