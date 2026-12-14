import type { Resettable } from "../../../src/modules/omp-ui/resettable.ts";

export class ResettableSpy implements Resettable {
  resets = 0;

  reset(): void {
    this.resets++;
  }
}
