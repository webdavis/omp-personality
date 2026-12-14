import type { PersonalityOn } from "../../../src/modules/command/personality-on.ts";

export class PersonalityOnStub implements PersonalityOn {
  constructor(private readonly resumed: string | undefined) {}

  async on(): Promise<string | undefined> {
    return this.resumed;
  }
}
