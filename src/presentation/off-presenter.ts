import type { Scope } from "../personality/scope.ts";
import type { MessageView } from "./message-view.ts";
import type { OffOutput } from "./off-output.ts";

const SAVED: Record<Scope, string> = {
  project: "this project's saved personality",
  user: "your saved personality",
};

export class OffPresenter implements OffOutput {
  constructor(private readonly view: MessageView) {}

  off(): void {
    this.view.info("omp-personality: off. omp's own personality applies from your next message.");
  }

  cleared(scope: Scope): void {
    this.view.info(`omp-personality: ${SAVED[scope]} is cleared.`);
  }

  nothingSaved(scope: Scope): void {
    this.view.info(`omp-personality: ${SAVED[scope]} is not set, so nothing changes.`);
  }
}
