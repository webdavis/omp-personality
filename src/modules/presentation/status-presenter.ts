import type { Personality } from "../personality/personality.ts";
import type { StatusDisplay } from "./status-display.ts";
import type { StatusOutput } from "./status-output.ts";
import type { StatusView } from "./status-view.ts";

export class StatusPresenter implements StatusOutput {
  constructor(private readonly view: StatusView) {}

  present(personality: Personality | undefined, _averageWords: number | undefined, display: StatusDisplay): void {
    const { name } = personality!;
    this.view.show({
      labels: [`personality: ${name}`, `p: ${name}`, `p: ${[...name][0]}`],
      color: display.statusColor,
    });
  }
}
