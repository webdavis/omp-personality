import type { PersonalityCatalog } from "../catalog/personality-catalog.ts";
import type { Personality } from "../catalog/personality.ts";
import { type Choice, type ChoiceLog, missingDefaultsOf, type SessionEntry } from "../choice/choice.ts";
import type { Personalities } from "../command/personalities.ts";
import type { Problem } from "../notices/notice.ts";
import type { Notices } from "../notices/notices.ts";
import { withPersonality } from "../prompt/personality-block.ts";
import { wordsIn } from "../reply-length/words.ts";
import type { Scope } from "../settings/settings.ts";
import type { ActiveStatus } from "./active-status.ts";
import type { SessionHooks } from "./session-hooks.ts";
import type { SessionSettings } from "./session-settings.ts";
import { changed, type SessionState, startedState, UNSTARTED } from "./session-state.ts";

export class PersonalitySession implements SessionHooks, Personalities {
  private state = UNSTARTED;

  constructor(
    private readonly catalog: Pick<PersonalityCatalog, "load" | "editablePathOf">,
    private readonly log: ChoiceLog,
    private readonly settings: SessionSettings,
    private readonly notices: Notices,
    private readonly status: ActiveStatus,
  ) {}

  async start(cwd: string, entries: readonly SessionEntry[] = [], model?: string): Promise<void> {
    const { personalities, problems } = await this.catalog.load(cwd);
    const settings = await this.settings.resolve(cwd);
    const started = startedState({ cwd, personalities, settings, entries, model });
    for (const notice of [...problems, ...settings.problems, ...missingDefaultsOf(started)]) this.notices.warn(notice);
    this.state = started;
    this.status.started(settings, started.active?.name);
  }

  useModel(model: string | undefined): void {
    this.become(changed(this.state, { model }));
  }

  async reload(): Promise<readonly Problem[]> {
    const { personalities, problems } = await this.catalog.load(this.state.cwd);
    this.become(changed(this.state, { personalities }));
    return problems;
  }

  choose(name: string, save?: Scope): Promise<Problem | undefined> {
    return this.saveThenMake(this.state.choice.choose(name), save, name);
  }

  off(save?: Scope): Promise<Problem | undefined> {
    return this.saveThenMake(this.state.choice.off(this.state.active), save, undefined);
  }

  on(): string | undefined {
    const on = this.state.choice.on();
    if (on) this.make(on);
    return on?.chosen;
  }

  all(): readonly Personality[] {
    return this.state.personalities;
  }

  active(): Personality | undefined {
    return this.state.active;
  }

  editablePathOf(name: string): Promise<string> {
    const { cwd, personalities } = this.state;
    return this.catalog.editablePathOf(
      cwd,
      personalities.find((personality) => personality.name === name)!,
    );
  }

  systemPromptFor(systemPrompt: readonly string[]): string[] | undefined {
    const { active } = this.state;
    if (!active) return undefined;
    const replaced = withPersonality(systemPrompt, active.text);
    if (!replaced) this.notices.warn({ kind: "no personality block", name: active.name });
    return replaced;
  }

  reminder(): string | undefined {
    return this.state.reminder;
  }

  replied(reply: string): void {
    this.status.replyCounted(wordsIn(reply));
  }

  private async saveThenMake(choice: Choice, save: Scope | undefined, name: string | undefined) {
    if (save) {
      const problem = await this.settings.saveDefault(save, name);
      if (problem) return problem;
      this.state = changed(this.state, { defaults: this.settings.defaults });
    }
    this.make(choice);
  }

  private make(choice: Choice): void {
    choice.recordIn(this.log);
    this.become(changed(this.state, { choice }));
  }

  private become(state: SessionState): void {
    this.state = state;
    this.status.personalityChanged(state.active?.name);
  }
}
