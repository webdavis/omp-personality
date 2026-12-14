import type { Scope } from "../../../src/modules/personality/scope.ts";
import type { OffOutput } from "../../../src/modules/presentation/off-output.ts";

export class OffOutputSpy implements OffOutput {
  readonly messages: string[] = [];

  off(): void {
    this.messages.push("off");
  }

  cleared(scope: Scope): void {
    this.messages.push(`cleared ${scope}`);
  }

  nothingSaved(scope: Scope): void {
    this.messages.push(`nothing saved ${scope}`);
  }
}
