import type { StatusChip } from "../../../src/modules/presentation/status-chip.ts";
import type { StatusView } from "../../../src/modules/presentation/status-view.ts";

export class StatusViewSpy implements StatusView {
  readonly shown: (StatusChip | "hidden")[] = [];

  show(chip: StatusChip): void {
    this.shown.push(chip);
  }

  hide(): void {
    this.shown.push("hidden");
  }
}
