import type { MessageView } from "../../../src/modules/presentation/message-view.ts";

export class MessageViewSpy implements MessageView {
  readonly messages: ({ info: string } | { warn: string })[] = [];

  info(text: string): void {
    this.messages.push({ info: text });
  }

  warn(text: string): void {
    this.messages.push({ warn: text });
  }
}
