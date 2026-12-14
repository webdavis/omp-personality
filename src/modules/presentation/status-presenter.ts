import type { Personality } from "../personality/personality.ts";
import type { StatusDisplay } from "./status-display.ts";
import type { StatusOutput } from "./status-output.ts";
import type { StatusView } from "./status-view.ts";

export class StatusPresenter implements StatusOutput {
  constructor(private readonly view: StatusView) {}

  present(personality: Personality | undefined, averageWords: number | undefined, display: StatusDisplay): void {
    const average = display.showReplyLength ? averageWords : undefined;
    if (!display.showStatus || (!personality && average === undefined)) return this.view.hide();
    this.view.show({ labels: labelsOf(personality?.name, average), color: display.statusColor });
  }
}

function labelsOf(name: string | undefined, average: number | undefined): string[] {
  if (name === undefined) return [`${average}w`];
  const labels = [`personality: ${name}`, `p: ${name}`, `p: ${[...name][0]}`];
  return average === undefined ? labels : [`personality: ${name} · ${average}w`, ...labels];
}
