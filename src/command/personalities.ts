export interface Personalities {
  names(): string[];
  choose(name: string): void;
  off(): void;
  on(): string | undefined;
}
