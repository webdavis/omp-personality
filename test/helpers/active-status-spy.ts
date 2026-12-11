import type { ActiveStatus } from "../../src/session/active-status.ts";
import type { StatusSettings } from "../../src/settings/resolved-settings.ts";

export class ActiveStatusSpy implements ActiveStatus {
  readonly messages: [string | undefined, StatusSettings][] = [];

  show(name: string | undefined, settings: StatusSettings): void {
    this.messages.push([name, settings]);
  }
}
