import type { MessageView } from "./message-view.ts";
import type { OnOutput } from "./on-output.ts";

export class OnPresenter implements OnOutput {
  constructor(private readonly view: MessageView) {}

  on(name: string): void {
    this.view.info(`omp-personality: ${name} applies again from your next message.`);
  }

  nothingToTurnOn(): void {
    this.view.info("omp-personality: no personality was on before, so nothing changes.");
  }
}
