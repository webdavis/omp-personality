export interface OnOutput {
  on(name: string): void;
  nothingToTurnOn(): void;
}
