import type { Chip, StatusSurface } from "../../src/status/status-surface.ts";

export class StatusSurfaceSpy implements StatusSurface {
  readonly messages: ({ show: Chip } | "clear")[] = [];
  unknownColors: string[] = [];

  show(chip: Chip): void {
    this.messages.push({ show: chip });
  }

  clear(): void {
    this.messages.push("clear");
  }

  knows(color: string): boolean {
    return !this.unknownColors.includes(color);
  }
}
