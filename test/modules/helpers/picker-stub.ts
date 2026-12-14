import type { Picked, Picker } from "../../../src/command/picker.ts";
import type { PickerMenu } from "../../../src/presentation/picker-menu.ts";

export class PickerStub implements Picker {
  readonly menus: PickerMenu[] = [];

  constructor(private readonly picked: Picked) {}

  async pick(menu: PickerMenu): Promise<Picked> {
    this.menus.push(menu);
    return this.picked;
  }
}
