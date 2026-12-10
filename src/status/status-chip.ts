import type { ActiveStatus } from "../session/active-status.ts";
import type { StatusSettings } from "../settings/resolved-settings.ts";
import { type ChipTier, chipTextOf, TIERS_RICHEST_FIRST, tierThatFits } from "./chip-tier.ts";
import type { OfferedChips, Room } from "./room.ts";
import type { StatusSurface } from "./status-surface.ts";

export class StatusChip implements ActiveStatus {
  private watching = false;
  private tierWithRoom: ChipTier = "whole label";
  private offered: OfferedChips | undefined;
  private reshow = () => {};

  constructor(
    private readonly surface: StatusSurface,
    private readonly room: Room,
  ) {}

  show(name: string | undefined, settings: StatusSettings): void {
    this.watchTheRoom();
    this.reshow = () => this.show(name, settings);
    if (name === undefined || !settings.showStatus) {
      this.offered = undefined;
      return this.surface.clear();
    }
    const chips = TIERS_RICHEST_FIRST.map((tier) => chipTextOf(name, tier));
    const text = chipTextOf(name, this.tierWithRoom);
    this.offered = { shown: text, chips };
    this.surface.show({ text, color: settings.statusColor });
  }

  private watchTheRoom(): void {
    if (this.watching) return;
    this.watching = true;
    this.room.watch(
      () => this.offered,
      (fits) => {
        this.tierWithRoom = tierThatFits(fits);
        this.reshow();
      },
    );
  }
}
