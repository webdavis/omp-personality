import type { EditOutput } from "../../../src/presentation/edit-output.ts";

export class EditOutputSpy implements EditOutput {
  readonly messages: unknown[] = [];

  closed(name: string, path: string): void {
    this.messages.push({ closed: name, path });
  }

  unknown(name: string, names: readonly string[]): void {
    this.messages.push({ unknown: name, names });
  }
}
