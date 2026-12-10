import type { Picker, PickerOption } from "../../src/command/picker.ts";

export class PickerSpy implements Picker {
  readonly messages: [string, readonly PickerOption[]][] = [];
  picked: string | undefined = "terse";

  async pick(title: string, options: readonly PickerOption[]): Promise<string | undefined> {
    this.messages.push([title, options]);
    return this.picked;
  }
}
