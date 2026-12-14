import type { Personality } from "../personality/personality.ts";
import type { StatusDisplay } from "./status-display.ts";

export interface StatusOutput {
  present(personality: Personality | undefined, averageWords: number | undefined, display: StatusDisplay): void;
}
