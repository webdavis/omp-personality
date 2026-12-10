import type { Personalities } from "../../src/command/personalities.ts";

export class PersonalitiesSpy implements Personalities {
  readonly messages: object[] = [];

  names(): string[] {
    return ["friendly", "terse"];
  }

  choose(name: string): void {
    this.messages.push({ choose: name });
  }

  off(): void {
    this.messages.push({ off: true });
  }
}
