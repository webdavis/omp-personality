import type { Personalities } from "../../src/command/personalities.ts";
import type { Scope } from "../../src/settings/settings.ts";

export class PersonalitiesSpy implements Personalities {
  readonly messages: object[] = [];
  previous: string | undefined = "terse";

  names(): string[] {
    return ["friendly", "terse"];
  }

  choose(name: string): void {
    this.messages.push({ choose: name });
  }

  off(): void {
    this.messages.push({ off: true });
  }

  on(): string | undefined {
    this.messages.push({ on: true });
    return this.previous;
  }

  async saveDefault(scope: Scope, name: string | undefined): Promise<void> {
    this.messages.push({ saveDefault: [scope, name] });
  }
}
