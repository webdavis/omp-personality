import type { PersonalitySelector } from "../personality/personality-selector.ts";
import type { StatusOutput } from "../presentation/status-output.ts";
import type { DisplaySettings } from "./display-settings.ts";
import type { ReplyAverage } from "./reply-average.ts";
import type { StatusRefresh } from "./status-refresh.ts";

export class OmpStatusRefresher implements StatusRefresh {
  constructor(
    private readonly selector: PersonalitySelector,
    private readonly meter: ReplyAverage,
    private readonly settings: DisplaySettings,
    private readonly presenter: StatusOutput,
  ) {}

  async refresh(): Promise<void> {
    const display = await this.settings.read();
    this.presenter.present(await this.selector.select(), this.meter.average(display.replyLengthOver), display);
  }
}
