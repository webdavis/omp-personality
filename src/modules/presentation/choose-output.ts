export interface ChooseOutput {
  chosen(name: string): void;
  unknown(name: string, names: readonly string[]): void;
}
