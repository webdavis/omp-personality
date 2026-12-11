import type { Problem } from "../notices/notice.ts";
import { type Defaults, type ResolvedSettings, resolvedSettingsOf, type StoredSettings } from "./resolved-settings.ts";
import type { SettingsStore } from "./settings-store.ts";

export type Scope = "user" | "project";

export class Settings {
  private cwd = "";
  private saved: Defaults = {};

  constructor(
    private readonly user: SettingsStore,
    private readonly project: SettingsStore,
  ) {}

  get defaults(): Defaults {
    return this.saved;
  }

  async resolve(cwd: string): Promise<ResolvedSettings> {
    this.cwd = cwd;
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
    this.saved = settings.defaults;
    return { ...settings, problems: [...unreadable, ...settings.problems] };
  }

  async saveDefault(scope: Scope, name: string | undefined): Promise<Problem | undefined> {
    const store = this[scope];
    const unsaved = await store.write(this.cwd, "default", name).then(
      () => undefined,
      (error: Error): Problem => ({
        kind: "unsaved default",
        scope,
        from: store.where(this.cwd),
        reason: error.message,
      }),
    );
    if (!unsaved) this.saved = { ...this.saved, [scope]: name };
    return unsaved;
  }
}
