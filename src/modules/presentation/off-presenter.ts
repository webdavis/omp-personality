import type { Scope } from "../personality/scope.ts";
import type { MessageView } from "./message-view.ts";
import type { OffOutput } from "./off-output.ts";

export class OffPresenter implements OffOutput {
  constructor(private readonly view: MessageView) {}

  off(): void {
    this.view.info("omp-personality: off. omp's own personality applies from your next message.");
  }

  cleared(_scope: Scope): void {
    this.view.info("omp-personality: this project's saved personality is cleared.");
  }
}
