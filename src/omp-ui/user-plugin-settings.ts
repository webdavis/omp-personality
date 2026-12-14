export interface UserPluginSettings {
  read(pluginName: string): Promise<Record<string, unknown>>;
}
