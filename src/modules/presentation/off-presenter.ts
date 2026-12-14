import type { MessageView } from "./message-view.ts";
import type { OffOutput } from "./off-output.ts";

export class OffPresenter implements OffOutput {
  constructor(private readonly view: MessageView) {}

  off(): void {
    this.view.info("omp-personality: off. omp's own personality applies from your next message.");
  }
}
