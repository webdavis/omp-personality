import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Notices } from "./notices.ts";

type NoticeUI = Pick<ExtensionUIContext, "notify">;

export class OmpNotices implements Notices {
  constructor(private readonly currentUI: () => NoticeUI) {}

  info(message: string): void {
    this.currentUI().notify(message, "info");
  }

  warn(message: string): void {
    this.currentUI().notify(message, "warning");
  }
}
