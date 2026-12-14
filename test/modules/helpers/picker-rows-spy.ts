import type { PickerEntry } from "../../../src/modules/presentation/picker-entry.ts";
import type { PickerMenu } from "../../../src/modules/presentation/picker-menu.ts";
import type { PickerRows } from "../../../src/modules/presentation/picker-rows.ts";

export class PickerRowsSpy implements PickerRows {
  readonly asked: [PickerEntry[], string | undefined][] = [];

  menuOf(entries: PickerEntry[], inUse: string | undefined): PickerMenu {
    this.asked.push([entries, inUse]);
    return { title: "pick one", rows: [], start: 0 };
  }
}
