import type { Scope } from "../personality/scope.ts";
import type { ListedPersonality } from "./listed-personality.ts";

export interface EditablePersonalities {
  editablePath(listed: ListedPersonality): Promise<string | undefined>;
  check(path: string): boolean;
  create(name: string, scope: Scope | undefined, text: string): Promise<string | undefined>;
}
