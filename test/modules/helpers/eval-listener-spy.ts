import type { EvalListener } from "../../../src/eval/eval-listener.ts";

export class EvalListenerSpy implements EvalListener {
  readonly started: [string, string, number][] = [];

  starting(name: string, model: string, calls: number): void {
    this.started.push([name, model, calls]);
  }
}
