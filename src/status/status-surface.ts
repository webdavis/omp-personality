export interface Chip {
  text: string;
  color: string;
}

export interface StatusSurface {
  show(chip: Chip): void;
  clear(): void;
  knows(color: string): boolean;
}
