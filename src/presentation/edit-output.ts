export interface EditOutput {
  closed(name: string, path: string): void;
  unknown(name: string, names: readonly string[]): void;
}
