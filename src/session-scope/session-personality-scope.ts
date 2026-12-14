import type { PersonalityScope } from "../selection/personality-scope.ts";
import type { ScopeAnswer } from "../selection/scope-answer.ts";
import type { PausablePersonalityScope } from "../setting/pausable-personality-scope.ts";
import type { SettablePersonalityScope } from "../setting/settable-personality-scope.ts";
import type { SessionHistory } from "./session-history.ts";

export class SessionPersonalityScope implements PersonalityScope, SettablePersonalityScope, PausablePersonalityScope {
  constructor(private readonly history: SessionHistory) {}

  async answer(): Promise<ScopeAnswer> {
    const choice = this.history.latest();
    if (choice && "off" in choice) return "off";
    return choice && { name: choice.name };
  }

  async set(name: string): Promise<boolean> {
    this.history.record({ name });
    return true;
  }

  pause(previous: string | undefined): void {
    const latest = this.history.latest();
    const earlier = latest && "off" in latest ? latest.previous : undefined;
    this.history.record({ off: true, previous: earlier ?? previous });
  }

  paused(): string | undefined {
    const latest = this.history.latest();
    return latest && "off" in latest ? latest.previous : undefined;
  }

  resume(): string | undefined {
    const previous = this.paused();
    if (previous !== undefined) this.history.record({ name: previous });
    return previous;
  }
}
