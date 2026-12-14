import type { MessageView } from "../presentation/message-view.ts";

export class OncePerSessionMessageView implements MessageView {
  private readonly shown = new Set<string>();

  constructor(private readonly view: MessageView) {}

  warn(text: string): void {
    if (this.shown.has(text)) return;
    this.shown.add(text);
    this.view.warn(text);
  }
}
