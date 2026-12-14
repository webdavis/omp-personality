import type { CurrentModel } from "../model-scope/current-model.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";

export class OmpCurrentModel implements CurrentModel {
  constructor(private readonly context: OmpContext) {}

  current(): string | undefined {
    const { model } = this.context.current();
    return model && `${model.provider}/${model.id}`;
  }
}
