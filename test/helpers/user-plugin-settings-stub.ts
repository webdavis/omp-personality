import type { UserPluginSettings } from "../../src/omp-ui/user-plugin-settings.ts";

export class UserPluginSettingsStub implements UserPluginSettings {
  readonly settings = new Map<string, Record<string, unknown>>();

  async read(pluginName: string): Promise<Record<string, unknown>> {
    return this.settings.get(pluginName) ?? {};
  }
}
