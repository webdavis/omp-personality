import type { ActiveStatus } from "../session/active-status.ts";
import type { StatusSettings } from "../settings/resolved-settings.ts";
import { chipTextOf } from "./chip-tier.ts";
import type { StatusSurface } from "./status-surface.ts";

export class StatusChip implements ActiveStatus {
  constructor(private readonly surface: StatusSurface) {}

  show(name: string | undefined, { showStatus, statusColor }: StatusSettings): void {
    if (name === undefined || !showStatus) return this.surface.clear();
    this.surface.show({ text: chipTextOf(name, "whole label"), color: statusColor });
  }
}
