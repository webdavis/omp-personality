import type { Problem } from "../notices/notice.ts";
import type { Defaults, ResolvedSettings } from "../settings/resolved-settings.ts";
import type { Scope } from "../settings/settings.ts";

export interface SessionSettings {
  readonly defaults: Defaults;
  resolve(cwd: string): Promise<ResolvedSettings>;
  saveDefault(scope: Scope, name: string | undefined): Promise<Problem | undefined>;
}
