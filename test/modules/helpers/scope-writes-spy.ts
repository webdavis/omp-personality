import type { Change } from "../../../src/modules/personality/change.ts";
import type { ClearablePersonalityScope } from "../../../src/modules/setting/clearable-personality-scope.ts";
import type { PausablePersonalityScope } from "../../../src/modules/setting/pausable-personality-scope.ts";
import type { SettablePersonalityScope } from "../../../src/modules/setting/settable-personality-scope.ts";

export class ScopeWritesSpy implements SettablePersonalityScope, ClearablePersonalityScope, PausablePersonalityScope {
  readonly names: string[] = [];
  readonly pauses: (string | undefined)[] = [];
  resumes = 0;

  constructor(
    private readonly clearing: Change = "changed",
    private readonly resumed: string | undefined = undefined,
    private readonly saving = true,
  ) {}

  async set(name: string): Promise<boolean> {
    this.names.push(name);
    return this.saving;
  }

  async clear(): Promise<Change> {
    return this.clearing;
  }

  pause(previous: string | undefined): void {
    this.pauses.push(previous);
  }

  paused(): string | undefined {
    return this.resumed;
  }

  resume(): string | undefined {
    this.resumes++;
    return this.resumed;
  }
}
