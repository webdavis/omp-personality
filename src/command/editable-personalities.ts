import type { Scope } from "../personality/scope.ts";
import type { EditedPersonality } from "./edited-personality.ts";
import type { ListedPersonality } from "./listed-personality.ts";

export interface EditablePersonalities {
  editablePath(listed: ListedPersonality): Promise<string | undefined>;
  check(path: string): boolean;
  review(path: string, template: string): EditedPersonality;
  remove(path: string): Promise<void>;
  create(name: string, scope: Scope | undefined, text: string): Promise<string | undefined>;
}
