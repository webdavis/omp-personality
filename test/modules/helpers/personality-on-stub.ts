import type { PersonalityOn } from "../../../src/modules/command/personality-on.ts";

export class PersonalityOnStub implements PersonalityOn {
  calls = 0;

  constructor(private readonly resumed: string | undefined | false) {}

  async on(): Promise<string | undefined | false> {
    this.calls++;
    return this.resumed;
  }
}
