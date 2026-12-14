import type { StatusChip } from "./status-chip.ts";

export interface StatusView {
  show(chip: StatusChip): void;
  hide(): void;
}
