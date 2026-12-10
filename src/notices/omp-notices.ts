import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { News, Problem } from "./notice.ts";
import { textOf } from "./notice-text.ts";
import type { Notices } from "./notices.ts";

type NoticeUI = Pick<ExtensionUIContext, "notify">;

export class OmpNotices implements Notices {
  constructor(private readonly currentUI: () => NoticeUI) {}

  info(news: News): void {
    this.currentUI().notify(textOf(news), "info");
  }

  warn(problem: Problem): void {
    this.currentUI().notify(textOf(problem), "warning");
  }
}
