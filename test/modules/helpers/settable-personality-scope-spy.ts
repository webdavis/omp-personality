import type { SettablePersonalityScope } from "../../../src/modules/setting/settable-personality-scope.ts";

export class SettablePersonalityScopeSpy implements SettablePersonalityScope {
  readonly names: string[] = [];

  set(name: string): void {
    this.names.push(name);
  }
}
