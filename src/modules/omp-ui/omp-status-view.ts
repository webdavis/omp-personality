import type { OmpContext } from "../omp-context/omp-context.ts";
import type { ProblemReporter } from "../personality/problem-reporter.ts";
import type { StatusChip } from "../presentation/status-chip.ts";
import type { StatusView } from "../presentation/status-view.ts";
import type { Room } from "./room.ts";

const KEY = "omp-personality";

export class OmpStatusView implements StatusView {
  constructor(
    private readonly context: OmpContext,
    private readonly room: Room,
    private readonly reporter: ProblemReporter,
  ) {}

  show({ labels, color }: StatusChip): void {
    const { ui } = this.context.current();
    ui.setStatus(KEY, ui.theme.fg(color, labels[0]!));
  }

  hide(): void {
    this.context.current().ui.setStatus(KEY, undefined);
  }
}
