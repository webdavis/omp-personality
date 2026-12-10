import type { Notices } from "../../src/notices/notices.ts";

export class NoticesSpy implements Notices {
  readonly messages: ({ info: string } | { warn: string })[] = [];

  info(message: string): void {
    this.messages.push({ info: message });
  }

  warn(message: string): void {
    this.messages.push({ warn: message });
  }
}
