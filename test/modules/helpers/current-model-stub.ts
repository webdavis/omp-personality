import type { CurrentModel } from "../../../src/model-scope/current-model.ts";

export class CurrentModelStub implements CurrentModel {
  constructor(private readonly model: string | undefined) {}

  current(): string | undefined {
    return this.model;
  }
}
