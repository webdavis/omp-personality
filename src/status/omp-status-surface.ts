import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Chip, StatusSurface } from "./status-surface.ts";

const KEY = "omp-personality";

type StatusUI = Pick<ExtensionUIContext, "setStatus"> & { theme: Pick<ExtensionTheme, "fg" | "fgSgr"> };

export class OmpStatusSurface implements StatusSurface {
  constructor(private readonly currentUI: () => StatusUI) {}

  show({ text, color }: Chip): void {
    const ui = this.currentUI();
    ui.setStatus(KEY, ui.theme.fg(color, text));
  }

  clear(): void {
    this.currentUI().setStatus(KEY, undefined);
  }

  knows(color: string): boolean {
    try {
      this.currentUI().theme.fgSgr(color);
      return true;
    } catch {
      return false;
    }
  }
}
