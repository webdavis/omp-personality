import type { MessageView } from "../../../src/modules/presentation/message-view.ts";

export class MessageViewSpy implements MessageView {
  readonly messages: { warn: string }[] = [];

  warn(text: string): void {
    this.messages.push({ warn: text });
  }
}
