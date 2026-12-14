import type { AfterPaint } from "../../../src/modules/omp-ui/after-paint.ts";

export class AfterPaintQueue implements AfterPaint {
  private readonly pending: (() => void)[] = [];

  run(task: () => void): void {
    this.pending.push(task);
  }

  runAll(): void {
    for (const task of this.pending.splice(0)) task();
  }
}
