import type { Display } from "../../../src/omp-ui/display.ts";
import type { DisplaySettings } from "../../../src/omp-ui/display-settings.ts";

export class DisplaySettingsStub implements DisplaySettings {
  constructor(private readonly display: Display) {}

  async read(): Promise<Display> {
    return this.display;
  }
}
