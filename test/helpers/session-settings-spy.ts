import type { Problem } from "../../src/notices/notice.ts";
import type { Defaults, ResolvedSettings } from "../../src/settings/resolved-settings.ts";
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

  get defaults(): Defaults {
    return this.resolved.defaults;
  }

  async resolve(cwd: string): Promise<ResolvedSettings> {
    this.messages.push({ resolve: cwd });
    return this.resolved;
  }

  async saveDefault(scope: Scope, name: string | undefined): Promise<Problem | undefined> {
    this.messages.push({ saveDefault: [scope, name] });
    return undefined;
  }
}
