import type { getPluginSettings } from "@oh-my-pi/pi-coding-agent/extensibility/plugins/loader";
import type { PluginManager } from "@oh-my-pi/pi-coding-agent/extensibility/plugins/manager";
import type { SettingsStore } from "./settings-store.ts";

const PLUGIN = "@webdavis/omp-personality";

type Manager = Pick<PluginManager, "setPluginSetting" | "deletePluginSetting">;

export class OmpPluginSettings implements SettingsStore {
  constructor(
    private readonly readSettings: typeof getPluginSettings,
    private readonly manager: (cwd: string) => Manager,
  ) {}

  where(): string {
    return "omp's plugin settings";
  }

  read(cwd: string): Promise<Record<string, unknown>> {
    return this.readSettings(PLUGIN, cwd);
  }

  async write(cwd: string, name: string, value: unknown): Promise<void> {
    const manager = this.manager(cwd);
    if (value === undefined) await manager.deletePluginSetting(PLUGIN, name);
    else await manager.setPluginSetting(PLUGIN, name, value);
  }
}
