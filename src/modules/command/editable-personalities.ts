import type { ListedPersonality } from "./listed-personality.ts";

export interface EditablePersonalities {
  editablePath(listed: ListedPersonality): Promise<string | undefined>;
  check(path: string): boolean;
}
