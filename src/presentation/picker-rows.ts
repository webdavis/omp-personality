import type { PickerEntry } from "./picker-entry.ts";
import type { PickerMenu } from "./picker-menu.ts";

export interface PickerRows {
  menuOf(entries: PickerEntry[], inUse: string | undefined): PickerMenu;
}
