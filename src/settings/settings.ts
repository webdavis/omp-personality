import type { Problem } from "../notices/notice.ts";
import { type ResolvedSettings, resolvedSettingsOf, type StoredSettings } from "./resolved-settings.ts";
import type { SettingsStore } from "./settings-store.ts";

export type Scope = "user" | "project";

export class Settings {
  constructor(
    private readonly user: SettingsStore,
    private readonly project: SettingsStore,
  ) {}

  async resolve(cwd: string): Promise<ResolvedSettings> {
    const unreadable: Problem[] = [];
    const storedIn = async (store: SettingsStore): Promise<StoredSettings> => {
      const from = store.where(cwd);
      const stored = await store.read(cwd).catch((error: Error) => {
        unreadable.push({ kind: "unreadable settings", from, reason: error.message });
        return {};
      });
      return { stored, from };
    };
    const settings = resolvedSettingsOf(await storedIn(this.user), await storedIn(this.project));
    return { ...settings, problems: [...unreadable, ...settings.problems] };
  }

  async saveDefault(cwd: string, scope: Scope, name: string | undefined): Promise<Problem | undefined> {
    const store = this[scope];
    return store.write(cwd, "default", name).then(
      () => undefined,
      (error: Error): Problem => ({ kind: "unsaved default", scope, from: store.where(cwd), reason: error.message }),
    );
  }
}
