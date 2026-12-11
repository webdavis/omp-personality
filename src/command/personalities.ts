import type { Scope } from "../settings/settings.ts";

export interface Personalities {
  names(): string[];
  choose(name: string): void;
  off(): void;
  on(): string | undefined;
  saveDefault(scope: Scope, name: string | undefined): Promise<void>;
}
