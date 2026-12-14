import type { EditablePersonalities } from "../../../src/modules/command/editable-personalities.ts";
import type { ListedPersonality } from "../../../src/modules/command/listed-personality.ts";

export class EditablePersonalitiesSpy implements EditablePersonalities {
  readonly messages: unknown[] = [];

  constructor(
    private readonly editable: string | undefined = "/home/terse.md",
    private readonly wellFormed = true,
  ) {}

  async editablePath(listed: ListedPersonality): Promise<string | undefined> {
    this.messages.push({ editablePath: listed.name });
    return this.editable;
  }

  check(path: string): boolean {
    this.messages.push({ check: path });
    return this.wellFormed;
  }
}
