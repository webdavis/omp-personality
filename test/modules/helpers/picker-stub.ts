import type { Picked, Picker } from "../../../src/modules/command/picker.ts";
import type { PickerMenu } from "../../../src/modules/presentation/picker-menu.ts";

export class PickerStub implements Picker {
  readonly menus: PickerMenu[] = [];

  constructor(private readonly picked: Picked) {}

  async pick(menu: PickerMenu): Promise<Picked> {
    this.menus.push(menu);
    return this.picked;
  }
}
