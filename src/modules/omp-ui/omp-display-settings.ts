import type { OmpContext } from "../omp-context/omp-context.ts";
import type { Display } from "./display.ts";
import type { DisplaySettings } from "./display-settings.ts";
import type { PluginSettingsLoader } from "./plugin-settings-loader.ts";

export class OmpDisplaySettings implements DisplaySettings {
  constructor(
    private readonly context: OmpContext,
    private readonly loader: PluginSettingsLoader,
  ) {}

  async read(): Promise<Display> {
    return { showStatus: true, statusColor: "accent", showReplyLength: true, replyLengthOver: 5 };
  }
}
