import type { Scope } from "../../../src/modules/personality/scope.ts";
import type { ChooseOutput } from "../../../src/modules/presentation/choose-output.ts";

export class ChooseOutputSpy implements ChooseOutput {
  readonly messages: (
    { chosen: string; scope?: Scope } | { unknown: string; names: readonly string[] } | { reserved: string }
  )[] = [];

  chosen(name: string, scope?: Scope): void {
    this.messages.push(scope ? { chosen: name, scope } : { chosen: name });
  }

  reserved(name: string): void {
    this.messages.push({ reserved: name });
  }

  unknown(name: string, names: readonly string[]): void {
    this.messages.push({ unknown: name, names });
  }
}
