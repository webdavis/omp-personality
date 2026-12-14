export interface PausablePersonalityScope {
  pause(previous: string | undefined): void;
  resume(): string | undefined;
}
