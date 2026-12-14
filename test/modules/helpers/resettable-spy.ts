import type { Resettable } from "../../../src/omp-ui/resettable.ts";

export class ResettableSpy implements Resettable {
  resets = 0;

  reset(): void {
    this.resets++;
  }
}
