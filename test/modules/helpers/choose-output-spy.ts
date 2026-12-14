import type { ChooseOutput } from "../../../src/modules/presentation/choose-output.ts";

export class ChooseOutputSpy implements ChooseOutput {
  readonly messages: ({ chosen: string } | { unknown: string; names: readonly string[] })[] = [];

  chosen(name: string): void {
    this.messages.push({ chosen: name });
  }

  unknown(name: string, names: readonly string[]): void {
    this.messages.push({ unknown: name, names });
  }
}
