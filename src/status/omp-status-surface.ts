import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Chip } from "./status-surface.ts";

const KEY = "omp-personality";

type StatusUI = Pick<ExtensionUIContext, "setStatus"> & { theme: Pick<ExtensionTheme, "fg"> };

export class OmpStatusSurface {
  constructor(private readonly currentUI: () => StatusUI) {}

  show({ text, color }: Chip): void {
    const ui = this.currentUI();
    ui.setStatus(KEY, ui.theme.fg(color, text));
  }

  clear(): void {
    this.currentUI().setStatus(KEY, undefined);
  }
}
