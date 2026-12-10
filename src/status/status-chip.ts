import type { ActiveStatus } from "../session/active-status.ts";
import type { StatusSettings } from "../settings/resolved-settings.ts";
import { chipTextOf } from "./chip-tier.ts";
import type { StatusSurface } from "./status-surface.ts";

export class StatusChip implements ActiveStatus {
  constructor(private readonly surface: StatusSurface) {}

  show(name: string | undefined, { statusColor }: StatusSettings): void {
    this.surface.show({ text: chipTextOf(name!, "whole label"), color: statusColor });
  }
}
