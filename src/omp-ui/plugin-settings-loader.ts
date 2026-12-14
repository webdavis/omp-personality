export interface PluginSettingsLoader {
  getPluginSettings(pluginName: string, cwd: string): Promise<Record<string, unknown>>;
}
