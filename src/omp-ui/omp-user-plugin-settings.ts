import { readFile } from "node:fs/promises";
import type { UserPluginSettings } from "./user-plugin-settings.ts";

export class OmpUserPluginSettings implements UserPluginSettings {
  constructor(private readonly lockfile: string) {}

  async read(pluginName: string): Promise<Record<string, unknown>> {
    const config = await readFile(this.lockfile, "utf8")
      .then(JSON.parse)
      .catch(() => ({}));
    return config?.settings?.[pluginName] ?? {};
  }
}
