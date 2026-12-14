import type { OfferedChips } from "./offered-chips.ts";

export interface Room {
  watch(offered: () => OfferedChips | undefined, onLayout: (fits: readonly boolean[]) => void): void;
  stopWatching(): void;
}
