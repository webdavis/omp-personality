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
      showStatus: typeof set.showStatus === "boolean" ? set.showStatus : true,
      statusColor: typeof set.statusColor === "string" && set.statusColor !== "" ? set.statusColor : "accent",
      showReplyLength: typeof set.showReplyLength === "boolean" ? set.showReplyLength : true,
      replyLengthOver: isCount(set.replyLengthOver) ? set.replyLengthOver : 5,
    };
  }
}

function isCount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0;
}
