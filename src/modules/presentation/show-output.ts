import type { ShownPersonality } from "./shown-personality.ts";

export interface ShowOutput {
  inUse(shown: ShownPersonality): void;
  ompsOwn(): void;
}
