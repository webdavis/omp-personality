import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Picker, PickerOption } from "./picker.ts";

type PickerUI = Pick<ExtensionUIContext, "select">;

export class OmpPicker implements Picker {
  constructor(private readonly currentUI: () => PickerUI) {}

  pick(title: string, options: readonly PickerOption[]): Promise<string | undefined> {
    return this.currentUI().select(title, [...options]);
  }
}
