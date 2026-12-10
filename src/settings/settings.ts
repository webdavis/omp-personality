import { type ResolvedSettings, resolvedSettingsOf } from "./resolved-settings.ts";
import type { SettingsStore } from "./settings-store.ts";

export class Settings {
  constructor(
    private readonly user: SettingsStore,
    private readonly project: SettingsStore,
  ) {}

  async resolve(cwd: string): Promise<ResolvedSettings> {
    return resolvedSettingsOf(
      { stored: await this.user.read(cwd), from: this.user.where(cwd) },
      { stored: await this.project.read(cwd), from: this.project.where(cwd) },
    );
  }
}
