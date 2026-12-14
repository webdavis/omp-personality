import type { ChooseOutput } from "./choose-output.ts";
import type { MessageView } from "./message-view.ts";

export class ChoosePresenter implements ChooseOutput {
  constructor(private readonly view: MessageView) {}

  chosen(name: string): void {
    this.view.info(`omp-personality: ${name} is now set for this session.`);
  }
}
