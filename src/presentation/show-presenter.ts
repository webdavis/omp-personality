import type { MessageView } from "./message-view.ts";
import type { ShowOutput } from "./show-output.ts";
import type { ShownPersonality } from "./shown-personality.ts";

export class ShowPresenter implements ShowOutput {
  constructor(private readonly view: MessageView) {}

  inUse({ name, path, instructions }: ShownPersonality): void {
    this.view.info(`omp-personality: ${name} is in use${path ? `, from ${path}` : ""}:\n\n${instructions}`);
  }

  ompsOwn(): void {
    this.view.info("omp-personality: omp's own personality is in use.");
  }
}
