import type { Pick } from "../presentation/pick.ts";
import type { PickerMenu } from "../presentation/picker-menu.ts";

export type Picked = Pick | "cancelled" | "no screen";

export interface Picker {
  pick(menu: PickerMenu): Promise<Picked>;
}
