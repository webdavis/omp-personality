import type { PluginSettingsLoader } from "../../../src/modules/omp-ui/plugin-settings-loader.ts";

export class PluginSettingsLoaderStub implements PluginSettingsLoader {
  readonly settings = new Map<string, Record<string, unknown>>();

  async getPluginSettings(pluginName: string, cwd: string): Promise<Record<string, unknown>> {
    return this.settings.get(`${pluginName} in ${cwd}`) ?? {};
  }
}
