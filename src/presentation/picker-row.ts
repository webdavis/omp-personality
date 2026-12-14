import type { Pick } from "./pick.ts";

export interface PickerRow {
  label: string;
  description: string;
  pick: Pick;
}
