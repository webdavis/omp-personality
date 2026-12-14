import type { OmpContext } from "../omp-context/omp-context.ts";
import type { Display } from "./display.ts";
import type { DisplaySettings } from "./display-settings.ts";
import type { PluginSettingsLoader } from "./plugin-settings-loader.ts";

const PLUGIN = "@webdavis/omp-personality";

export class OmpDisplaySettings implements DisplaySettings {
  constructor(
    private readonly context: OmpContext,
    private readonly loader: PluginSettingsLoader,
  ) {}

  async read(): Promise<Display> {
    const set = await this.loader.getPluginSettings(PLUGIN, this.context.current().cwd);
    return {
      showStatus: (set.showStatus as boolean) ?? true,
      statusColor: (set.statusColor as string) ?? "accent",
      showReplyLength: (set.showReplyLength as boolean) ?? true,
      replyLengthOver: (set.replyLengthOver as number) ?? 5,
    };
  }
}
