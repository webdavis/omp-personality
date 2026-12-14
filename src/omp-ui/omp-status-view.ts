import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { StatusChip } from "../presentation/status-chip.ts";
import type { StatusView } from "../presentation/status-view.ts";
import type { OfferedChips } from "./offered-chips.ts";
import type { Room } from "./room.ts";

const KEY = "omp-personality";

export class OmpStatusView implements StatusView {
  private offered: OfferedChips | undefined;
  private watching = false;
  private fits: readonly boolean[] = [];
  private chip: StatusChip | undefined;

  constructor(
    private readonly context: OmpContext,
    private readonly room: Room,
    private readonly reporter: ProblemReporter,
  ) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("session_shutdown", (_event, ctx) => {
      if (ctx.agent.kind === "main") this.room.stopWatching();
    });
  }

  show(chip: StatusChip): void {
    this.chip = chip;
    this.watchTheRoom();
    const { labels, color } = chip;
    const { ui } = this.context.current();
    const shown = this.fits.length === 0 ? labels[0]! : (labels[this.fits.indexOf(true)] ?? labels.at(-1)!);
    this.offered = { shown, chips: labels };
    ui.setStatus(KEY, ui.theme.fg(this.known(color), shown));
  }

  private watchTheRoom(): void {
    if (this.watching) return;
    this.watching = true;
    this.room.watch(
      () => this.offered,
      (fits) => {
        this.fits = fits;
        if (this.chip) this.show(this.chip);
      },
    );
  }

  private known(color: string): string {
    try {
      this.context.current().ui.theme.fgSgr(color);
      return color;
    } catch {
      this.reporter.report({ kind: "unknown colour", colour: color });
      return "accent";
    }
  }

  hide(): void {
    this.chip = undefined;
    this.offered = undefined;
    this.context.current().ui.setStatus(KEY, undefined);
  }
}
