import type { SettingsStore } from "../../src/settings/settings-store.ts";

export class SettingsStoreSpy implements SettingsStore {
  readonly messages: object[] = [];
  stored: Record<string, unknown> = {};
  unreadable: Error | undefined;

  constructor(private readonly name: string) {}

  where(): string {
    return this.name;
  }

  async read(cwd: string): Promise<Record<string, unknown>> {
    this.messages.push({ read: cwd });
    if (this.unreadable) throw this.unreadable;
    return this.stored;
  }

  async write(cwd: string, name: string, value: unknown): Promise<void> {
    this.messages.push({ write: [cwd, name, value] });
    if (this.unreadable) throw this.unreadable;
  }
}
