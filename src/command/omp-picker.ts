import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Picker, PickerOption } from "./picker.ts";

type PickerUI = Pick<ExtensionUIContext, "select">;

export class OmpPicker implements Picker {
  constructor(private readonly currentUI: () => PickerUI) {}

  async pick<T>(title: string, options: readonly PickerOption<T>[]): Promise<T | undefined> {
    const picked = await this.currentUI().select(
      title,
      options.map(({ label, description }) => ({ label, description })),
    );
    return options.find(({ label }) => label === picked)?.value;
  }
}
