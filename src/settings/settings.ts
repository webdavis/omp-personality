import { type ResolvedSettings, resolvedSettingsOf, type StoredSettings } from "./resolved-settings.ts";
import type { SettingsStore } from "./settings-store.ts";

export type Scope = "user" | "project";

export const DEFAULT_OF_SCOPE: Record<Scope, string> = { user: "your default", project: "this project's default" };

export class Settings {
  constructor(
    private readonly user: SettingsStore,
    private readonly project: SettingsStore,
  ) {}

  async resolve(cwd: string): Promise<ResolvedSettings> {
    const unreadable: string[] = [];
    const storedIn = async (store: SettingsStore): Promise<StoredSettings> => {
      const from = store.where(cwd);
      const stored = await store.read(cwd).catch((error: Error) => {
        unreadable.push(`omp-personality: ${from} cannot be read, so its settings are skipped: ${error.message}`);
        return {};
      });
      return { stored, from };
    };
    const settings = resolvedSettingsOf(await storedIn(this.user), await storedIn(this.project));
    return { ...settings, notices: [...unreadable, ...settings.notices] };
  }

  async saveDefault(cwd: string, scope: Scope, name: string | undefined): Promise<void> {
    await this[scope].write(cwd, "default", name);
  }
}
