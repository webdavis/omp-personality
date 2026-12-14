import type { PersonalityChooser } from "../../../src/modules/command/personality-chooser.ts";

export class PersonalityChooserSpy implements PersonalityChooser {
  readonly names: string[] = [];

  async choose(name: string): Promise<boolean> {
    this.names.push(name);
    return true;
  }
}
