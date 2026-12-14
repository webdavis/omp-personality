import type { EvalListener } from "../../src/eval/eval-listener.ts";

export class EvalListenerSpy implements EvalListener {
  readonly started: [string, string, string, number][] = [];

  starting(name: string, model: string, judge: string, prompts: number): void {
    this.started.push([name, model, judge, prompts]);
  }
}
