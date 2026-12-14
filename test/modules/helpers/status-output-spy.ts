import type { Personality } from "../../../src/modules/personality/personality.ts";
import type { StatusDisplay } from "../../../src/modules/presentation/status-display.ts";
import type { StatusOutput } from "../../../src/modules/presentation/status-output.ts";

export class StatusOutputSpy implements StatusOutput {
  readonly presented: [Personality | undefined, number | undefined, StatusDisplay][] = [];

  present(personality: Personality | undefined, averageWords: number | undefined, display: StatusDisplay): void {
    this.presented.push([personality, averageWords, display]);
  }
}
