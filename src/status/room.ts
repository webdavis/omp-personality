export interface OfferedChips {
  shown: string;
  chips: readonly string[];
}

export interface Room {
  watch(offered: () => OfferedChips | undefined, onLayout: (fits: readonly boolean[]) => void): void;
}
