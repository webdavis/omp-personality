import type { Personality } from "../../src/catalog/personality.ts";
import type { Personalities } from "../../src/command/personalities.ts";
import type { Problem } from "../../src/notices/notice.ts";
import type { Scope } from "../../src/settings/settings.ts";
import { aPersonality } from "./personalities.ts";

export class PersonalitiesSpy implements Personalities {
  readonly messages: object[] = [];
  previous: string | undefined = "terse";
  inUse: Personality | undefined = aPersonality("terse");
  problems: Problem[] = [];

  known: Personality[] = [
    aPersonality("friendly"),
    { ...aPersonality("terse"), description: "Pragmatic, with replies kept short" },
  ];

  all(): readonly Personality[] {
    return this.known;
  }

  active(): Personality | undefined {
    return this.inUse;
  }

  async choose(name: string, save?: Scope): Promise<Problem | undefined> {
    this.messages.push({ choose: name, save });
    return undefined;
  }

  async off(save?: Scope): Promise<Problem | undefined> {
    this.messages.push({ off: true, save });
    return undefined;
  }

  on(): string | undefined {
    this.messages.push({ on: true });
    return this.previous;
  }

  async editablePathOf(name: string): Promise<string> {
    this.messages.push({ editablePathOf: name });
    return `/user/${name}.md`;
  }

  async reload(): Promise<readonly Problem[]> {
    this.messages.push({ reload: true });
    return this.problems;
  }
}
