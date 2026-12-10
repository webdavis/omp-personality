import type { Problem } from "../notices/notice.ts";
import type { ResolvedSettings } from "../settings/resolved-settings.ts";
import type { Scope } from "../settings/settings.ts";

export interface SessionSettings {
  resolve(cwd: string): Promise<ResolvedSettings>;
  saveDefault(cwd: string, scope: Scope, name: string | undefined): Promise<Problem | undefined>;
}
