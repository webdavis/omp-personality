import type { CurrentModel } from "../../../src/modules/model-scope/current-model.ts";

export class CurrentModelStub implements CurrentModel {
  constructor(private readonly model: string | undefined) {}

  current(): string | undefined {
    return this.model;
  }
}
