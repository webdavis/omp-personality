export interface SettingsStore {
  where(cwd: string): string;
  read(cwd: string): Promise<Record<string, unknown>>;
  write(cwd: string, name: string, value: unknown): Promise<void>;
}
