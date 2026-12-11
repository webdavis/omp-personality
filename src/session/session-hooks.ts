import type { SessionEntry } from "../choice/choice.ts";

export interface SessionHooks {
  start(cwd: string, entries: readonly SessionEntry[], model: string | undefined): Promise<void>;
  useModel(model: string | undefined): void;
  systemPromptFor(systemPrompt: readonly string[]): string[] | undefined;
  reminder(): string | undefined;
  replied(reply: string): void;
}
