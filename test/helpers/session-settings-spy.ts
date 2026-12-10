import type { Problem } from "../../src/notices/notice.ts";
import type { ResolvedSettings } from "../../src/settings/resolved-settings.ts";
import type { Scope } from "../../src/settings/settings.ts";
import type { SessionSettings } from "../../src/session/session-settings.ts";

export class SessionSettingsSpy implements SessionSettings {
  readonly messages: object[] = [];
  resolved: ResolvedSettings = {
    defaults: {},
    status: { showStatus: true, statusColor: "accent" },
    reminders: true,
    replyLength: { show: true, over: 5 },
    problems: [],
  };

  async resolve(cwd: string): Promise<ResolvedSettings> {
    this.messages.push({ resolve: cwd });
    return this.resolved;
  }

  async saveDefault(cwd: string, scope: Scope, name: string | undefined): Promise<Problem | undefined> {
    this.messages.push({ saveDefault: [cwd, scope, name] });
    return undefined;
  }
}
