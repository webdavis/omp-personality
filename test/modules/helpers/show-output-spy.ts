import type { ShowOutput } from "../../../src/modules/presentation/show-output.ts";
import type { ShownPersonality } from "../../../src/modules/presentation/shown-personality.ts";

export class ShowOutputSpy implements ShowOutput {
  readonly shown: (ShownPersonality | "omp's own")[] = [];

  inUse(shown: ShownPersonality): void {
    this.shown.push(shown);
  }

  ompsOwn(): void {
    this.shown.push("omp's own");
  }
}
