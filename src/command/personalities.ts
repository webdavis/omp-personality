import type { Personality } from "../catalog/personality.ts";
import type { Problem } from "../notices/notice.ts";
import type { Scope } from "../settings/settings.ts";

export interface Personalities {
  all(): readonly Personality[];
  active(): Personality | undefined;
  choose(name: string, save?: Scope): Promise<Problem | undefined>;
  off(save?: Scope): Promise<Problem | undefined>;
  on(): string | undefined;
  editablePathOf(name: string): Promise<string>;
  reload(): Promise<readonly Problem[]>;
}
