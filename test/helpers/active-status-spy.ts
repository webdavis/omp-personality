import type { ActiveStatus } from "../../src/session/active-status.ts";
import type { ResolvedSettings } from "../../src/settings/resolved-settings.ts";

export class ActiveStatusSpy implements ActiveStatus {
  readonly messages: object[] = [];

  started(settings: ResolvedSettings, name: string | undefined): void {
    this.messages.push({ started: [settings, name] });
  }

  personalityChanged(name: string | undefined): void {
    this.messages.push({ personalityChanged: name });
  }

  replyCounted(words: number): void {
    this.messages.push({ replyCounted: words });
  }
}
