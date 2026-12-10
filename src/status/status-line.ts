import type { Notices } from "../notices/notices.ts";
import type { ActiveStatus } from "../session/active-status.ts";
import { type ResolvedSettings, resolvedSettingsOf } from "../settings/resolved-settings.ts";
import { type ChipTier, chipTextOf, TIERS_RICHEST_FIRST, tierThatFits } from "./chip-tier.ts";
import type { OfferedChips, Room } from "./room.ts";
import type { StatusSurface } from "./status-surface.ts";

type StatusLineSettings = Pick<ResolvedSettings, "status" | "replyLength">;

const NOTHING_STORED = { stored: {}, from: "" };

export class StatusLine implements ActiveStatus {
  private settings: StatusLineSettings = resolvedSettingsOf(NOTHING_STORED, NOTHING_STORED);
  private name: string | undefined;
  private replyLengths: readonly number[] = [];
  private tierWithRoom: ChipTier = "whole label with reply length";
  private offered: OfferedChips | undefined;
  private watching = false;

  constructor(
    private readonly surface: StatusSurface,
    private readonly room: Room,
    private readonly notices: Notices,
  ) {}

  started(settings: StatusLineSettings, name: string | undefined): void {
    this.settings = settings;
    this.replyLengths = [];
    this.personalityChanged(name);
  }

  personalityChanged(name: string | undefined): void {
    this.name = name;
    this.draw();
  }

  replyCounted(words: number): void {
    this.replyLengths = [...this.replyLengths, words].slice(-this.settings.replyLength.over);
    this.draw();
  }

  private draw(): void {
    this.watchTheRoom();
    const { status, replyLength } = this.settings;
    const average = replyLength.show ? averageOf(this.replyLengths) : undefined;
    if ((this.name === undefined && average === undefined) || !status.showStatus) {
      this.offered = undefined;
      return this.surface.clear();
    }
    const chips = TIERS_RICHEST_FIRST.map((tier) => chipTextOf(this.name, tier, average));
    const text = chipTextOf(this.name, this.tierWithRoom, average);
    this.offered = { shown: text, chips };
    this.surface.show({ text, color: this.colorOf(status.statusColor) });
  }

  private colorOf(color: string): string {
    if (this.surface.knows(color)) return color;
    this.notices.warn(
      `omp-personality: statusColor ${color} is no colour in omp's theme, so the chip is drawn in accent.`,
    );
    return "accent";
  }

  private watchTheRoom(): void {
    if (this.watching) return;
    this.watching = true;
    this.room.watch(
      () => this.offered,
      (fits) => {
        this.tierWithRoom = tierThatFits(fits);
        this.draw();
      },
    );
  }
}

function averageOf(lengths: readonly number[]): number | undefined {
  if (lengths.length === 0) return undefined;
  return Math.round(lengths.reduce((sum, length) => sum + length, 0) / lengths.length);
}
