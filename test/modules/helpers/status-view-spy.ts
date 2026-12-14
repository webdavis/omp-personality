import type { StatusChip } from "../../../src/presentation/status-chip.ts";
import type { StatusView } from "../../../src/presentation/status-view.ts";

export class StatusViewSpy implements StatusView {
  readonly shown: (StatusChip | "hidden")[] = [];

  show(chip: StatusChip): void {
    this.shown.push(chip);
  }

  hide(): void {
    this.shown.push("hidden");
  }
}
