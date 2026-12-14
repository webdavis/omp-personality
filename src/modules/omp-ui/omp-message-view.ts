import type { OmpContext } from "../omp-context/omp-context.ts";
import type { MessageView } from "../presentation/message-view.ts";

export class OmpMessageView implements MessageView {
  constructor(private readonly context: OmpContext) {}

  warn(text: string): void {
    this.context.current().ui.notify(text, "warning");
  }
}
