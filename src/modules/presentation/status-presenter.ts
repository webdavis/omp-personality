import type { Personality } from "../personality/personality.ts";
import type { StatusDisplay } from "./status-display.ts";
import type { StatusOutput } from "./status-output.ts";
import type { StatusView } from "./status-view.ts";

export class StatusPresenter implements StatusOutput {
  constructor(private readonly view: StatusView) {}

  present(personality: Personality | undefined, averageWords: number | undefined, display: StatusDisplay): void {
    if (!display.showStatus || (!personality && averageWords === undefined)) return this.view.hide();
    if (!personality) return this.view.show({ labels: [`${averageWords}w`], color: display.statusColor });
    const { name } = personality;
    const labels = [`personality: ${name}`, `p: ${name}`, `p: ${[...name][0]}`];
    if (averageWords !== undefined) labels.unshift(`personality: ${name} · ${averageWords}w`);
    this.view.show({ labels, color: display.statusColor });
  }
}
