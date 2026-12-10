import type { Notices } from "../notices/notices.ts";
import type { ActiveStatus } from "../session/active-status.ts";
import type { StatusSettings } from "../settings/resolved-settings.ts";
import { type ChipTier, chipTextOf, TIERS_RICHEST_FIRST, tierThatFits } from "./chip-tier.ts";
import type { OfferedChips, Room } from "./room.ts";
import type { StatusSurface } from "./status-surface.ts";

export class StatusChip implements ActiveStatus {
  private watching = false;
  private tierWithRoom: ChipTier = "whole label with reply length";
  private offered: OfferedChips | undefined;
  private reshow = () => {};
  private readonly warnedColors = new Set<string>();

  constructor(
    private readonly surface: StatusSurface,
    private readonly room: Room,
    private readonly notices: Notices,
  ) {}

  show(name: string | undefined, settings: StatusSettings, replyLength?: number): void {
    this.watchTheRoom();
    this.reshow = () => this.show(name, settings, replyLength);
    if ((name === undefined && replyLength === undefined) || !settings.showStatus) {
      this.offered = undefined;
      return this.surface.clear();
    }
    const chips = TIERS_RICHEST_FIRST.map((tier) => chipTextOf(name, tier, replyLength));
    const text = chipTextOf(name, this.tierWithRoom, replyLength);
    this.offered = { shown: text, chips };
    this.surface.show({ text, color: this.colorOf(settings.statusColor) });
  }

  private colorOf(color: string): string {
    if (this.surface.knows(color)) return color;
    if (!this.warnedColors.has(color)) {
      this.warnedColors.add(color);
      this.notices.warn(
        `omp-personality: statusColor ${color} is no colour in omp's theme, so the chip is drawn in accent.`,
      );
    }
    return "accent";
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
