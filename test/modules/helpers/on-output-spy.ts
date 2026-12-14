import type { OnOutput } from "../../../src/modules/presentation/on-output.ts";

export class OnOutputSpy implements OnOutput {
  readonly messages: string[] = [];

  on(name: string): void {
    this.messages.push(`on ${name}`);
  }

  nothingToTurnOn(): void {
    this.messages.push("nothing to turn on");
  }
}
