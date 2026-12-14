import type { EditablePersonalities } from "../../../src/modules/command/editable-personalities.ts";
import type { EditedPersonality } from "../../../src/modules/command/edited-personality.ts";
import type { Scope } from "../../../src/modules/personality/scope.ts";
import type { ListedPersonality } from "../../../src/modules/command/listed-personality.ts";

export class EditablePersonalitiesSpy implements EditablePersonalities {
  readonly messages: unknown[] = [];

  editable: string | undefined = "/home/terse.md";
  wellFormed = true;
  reviewed: EditedPersonality = "valid";
  created: string | undefined = "/home/pirate.md";

  async editablePath(listed: ListedPersonality): Promise<string | undefined> {
    this.messages.push({ editablePath: listed.name });
    return this.editable;
  }

  async create(name: string, scope: Scope | undefined, text: string): Promise<string | undefined> {
    this.messages.push({ create: name, scope, text });
    return this.created;
  }

  async remove(path: string): Promise<void> {
    this.messages.push({ remove: path });
  }

  review(path: string, template: string): EditedPersonality {
    this.messages.push({ review: path, template });
    return this.reviewed;
  }

  check(path: string): boolean {
    this.messages.push({ check: path });
    return this.wellFormed;
  }
}
