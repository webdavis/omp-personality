import type { Picker, PickerOption } from "../../src/command/picker.ts";

export class PickerSpy implements Picker {
  readonly messages: [string, readonly PickerOption<unknown>[]][] = [];
  picked: string | undefined = "terse";

  async pick<T>(title: string, options: readonly PickerOption<T>[]): Promise<T | undefined> {
    this.messages.push([title, options]);
    return options.find(({ label }) => label === this.picked)?.value;
  }
}
