import type { PickerRow } from "./picker-row.ts";

export interface PickerMenu {
  title: string;
  rows: PickerRow[];
  start: number;
}
