import type { CatalogLoader } from "../catalog/catalog-loader.ts";
import type { Personality } from "../catalog/personality.ts";
import { type Choice, type ChoiceLog, missingDefaultsOf, type SessionEntry } from "../choice/choice.ts";
import type { Personalities } from "../command/personalities.ts";
import type { Notices } from "../notices/notices.ts";
import { withPersonality } from "../prompt/personality-block.ts";
import { averageOf } from "../reply-length/reply-lengths.ts";
import { wordsIn } from "../reply-length/words.ts";
import type { Scope } from "../settings/settings.ts";
import type { ActiveStatus } from "./active-status.ts";
import type { SessionHooks } from "./session-hooks.ts";
import type { SessionSettings } from "./session-settings.ts";
import { changed, replied, type SessionState, startedState, UNSTARTED } from "./session-state.ts";

export class PersonalitySession implements SessionHooks, Personalities {
  private state = UNSTARTED;

  constructor(
    private readonly catalog: CatalogLoader,
    private readonly log: ChoiceLog,
    private readonly settings: SessionSettings,
    private readonly notices: Notices,
    private readonly status: ActiveStatus,
  ) {}

  async start(cwd: string, entries: readonly SessionEntry[] = [], model?: string): Promise<void> {
    const { personalities, problems } = await this.catalog.load(cwd);
    const settings = await this.settings.resolve(cwd);
    const started = startedState({ cwd, personalities, settings, entries, model });
    for (const notice of [...problems, ...settings.notices, ...missingDefaultsOf(started)]) this.notices.warn(notice);
    this.become(started);
  }

  useModel(model: string | undefined): void {
    this.become(changed(this.state, { model }));
  }

  async reload(): Promise<readonly string[]> {
    const { personalities, problems } = await this.catalog.load(this.state.cwd);
    this.state = changed(this.state, { personalities });
    return problems;
  }

  choose(name: string): void {
    this.make(this.state.choice.choose(name));
  }

  off(): void {
    this.make(this.state.choice.off(this.state.active));
  }

  on(): string | undefined {
    const on = this.state.choice.on();
    if (on) this.make(on);
    return on?.chosen;
  }

  async saveDefault(scope: Scope, name: string | undefined): Promise<void> {
    await this.settings.saveDefault(this.state.cwd, scope, name);
    this.become(changed(this.state, { defaults: { ...this.state.defaults, [scope]: name } }));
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
    if (!replaced)
      this.notices.warn(
        `omp-personality: omp's prompt has no personality to swap, so ${active.name} cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default`,
      );
    return replaced;
  }

  reminder(): string | undefined {
    return this.state.reminder;
  }

  replied(reply: string): void {
    this.become(replied(this.state, wordsIn(reply)));
  }

  private make(choice: Choice): void {
    choice.recordIn(this.log);
    this.become(changed(this.state, { choice }));
  }

  private become(state: SessionState): void {
    this.state = state;
    const { active, status, replyLength, replyLengths } = state;
    this.status.show(active?.name, status, replyLength.show ? averageOf(replyLengths) : undefined);
  }
}
