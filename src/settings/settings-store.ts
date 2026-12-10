export interface SettingsStore {
  read(cwd: string): Promise<Record<string, unknown>>;
}
