import type { SettablePersonalityScope } from "../../../src/modules/setting/settable-personality-scope.ts";

export class SettablePersonalityScopeSpy implements SettablePersonalityScope {
  readonly names: string[] = [];

  async set(name: string): Promise<boolean> {
    this.names.push(name);
    return true;
  }
}
