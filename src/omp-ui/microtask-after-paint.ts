import type { AfterPaint } from "./after-paint.ts";

export class MicrotaskAfterPaint implements AfterPaint {
  run(task: () => void): void {
    queueMicrotask(task);
  }
}
