import type { News, Problem } from "../../src/notices/notice.ts";
import type { Notices } from "../../src/notices/notices.ts";

export class NoticesSpy implements Notices {
  readonly messages: ({ info: News } | { warn: Problem })[] = [];

  info(news: News): void {
    this.messages.push({ info: news });
  }

  warn(problem: Problem): void {
    this.messages.push({ warn: problem });
  }
}
