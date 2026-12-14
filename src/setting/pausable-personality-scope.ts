export interface PausablePersonalityScope {
  pause(previous: string | undefined): void;
  paused(): string | undefined;
  resume(): string | undefined;
}
