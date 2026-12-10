import type { Personality } from "../catalog/personality.ts";
import type { Scope } from "../settings/settings.ts";

export interface Personalities {
  all(): readonly Personality[];
  active(): Personality | undefined;
  choose(name: string): void;
  off(): void;
  on(): string | undefined;
  saveDefault(scope: Scope, name: string | undefined): Promise<void>;
}
