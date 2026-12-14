import type { Display } from "./display.ts";

export interface DisplaySettings {
  read(): Promise<Display>;
}
