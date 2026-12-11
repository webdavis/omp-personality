import type { CatalogLoader } from "../catalog/catalog-loader.ts";
import type { Personality } from "../catalog/personality.ts";
import { activePersonalityOf } from "../choice/active-personality.ts";
import type { Choice } from "../choice/choice.ts";
import { missingDefaultsOf } from "../choice/missing-defaults.ts";
import type { ChoiceLog } from "../choice/choice-log.ts";
import { choiceOf, type SessionEntry } from "../choice/session-entries.ts";
import type { Personalities } from "../command/personalities.ts";
import type { Notices } from "../notices/notices.ts";
import { withPersonality } from "../prompt/personality-block.ts";
import { averageOf, withReply } from "../reply-length/reply-lengths.ts";
import { wordsIn } from "../reply-length/words.ts";
import type { Defaults, ReplyLengthSettings, StatusSettings } from "../settings/resolved-settings.ts";
import type { Scope } from "../settings/settings.ts";
import type { ActiveStatus } from "./active-status.ts";
import type { SessionSettings } from "./session-settings.ts";

export class PersonalitySession implements Personalities {
  private personalities: readonly Personality[] = [];
  private choice: Choice;
  private defaults: Defaults = {};
  private statusSettings!: StatusSettings;
  private reminders = true;
  private replyLength!: ReplyLengthSettings;
  private replyLengths: number[] = [];
  private cwd = "";
  private model: string | undefined;

  constructor(
    private readonly catalog: CatalogLoader,
    private readonly log: ChoiceLog,
    private readonly settings: SessionSettings,
    private readonly notices: Notices,
    private readonly status: ActiveStatus,
  ) {}

  async start(cwd: string, entries: readonly SessionEntry[] = [], model?: string): Promise<void> {
    this.cwd = cwd;
    this.model = model;
    const problems = await this.reload();
    const settings = await this.settings.resolve(cwd);
    this.defaults = settings.defaults;
    const missingDefaults = missingDefaultsOf(this.defaults, this.personalities);
    for (const notice of [...problems, ...settings.notices, ...missingDefaults]) this.notices.warn(notice);
    this.choice = choiceOf(entries);
    this.statusSettings = settings.status;
    this.reminders = settings.reminders;
    this.replyLength = settings.replyLength;
    this.replyLengths = [];
    this.showStatus();
  }

  useModel(model: string | undefined): void {
    this.model = model;
    this.showStatus();
  }

  async reload(): Promise<readonly string[]> {
    const { personalities, problems } = await this.catalog.load(this.cwd);
    this.personalities = personalities;
    return problems;
  }

  choose(name: string): void {
    this.make({ name });
  }

  off(): void {
    this.make({ off: true, previous: this.previous() ?? this.active()?.name });
  }

  private make(choice: Choice): void {
    this.choice = choice;
    this.log.record(choice);
    this.showStatus();
  }

  on(): string | undefined {
    const previous = this.previous();
    if (previous) this.choose(previous);
    return previous;
  }

  private previous(): string | undefined {
    return this.choice && "off" in this.choice ? this.choice.previous : undefined;
  }

  async saveDefault(scope: Scope, name: string | undefined): Promise<void> {
    await this.settings.saveDefault(this.cwd, scope, name);
    this.defaults = { ...this.defaults, [scope]: name };
    this.showStatus();
  }

  all(): readonly Personality[] {
    return this.personalities;
  }

  editablePathOf(name: string): Promise<string> {
    return this.catalog.editablePathOf(
      this.cwd,
      this.personalities.find((personality) => personality.name === name)!,
    );
  }

  systemPromptFor(systemPrompt: readonly string[]): string[] | undefined {
    const active = this.active();
    if (!active) return undefined;
    const replaced = withPersonality(systemPrompt, active.text);
    if (!replaced)
      this.notices.warn(
        `omp-personality: omp's prompt has no personality to swap, so ${active.name} cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default`,
      );
    return replaced;
  }

  reminder(): string | undefined {
    return this.reminders ? this.active()?.reminder : undefined;
  }

  replied(reply: string): void {
    this.replyLengths = withReply(this.replyLengths, wordsIn(reply), this.replyLength.over);
    this.showStatus();
  }

  private showStatus(): void {
    const replyLength = this.replyLength.show ? averageOf(this.replyLengths) : undefined;
    this.status.show(this.active()?.name, this.statusSettings, replyLength);
  }

  active(): Personality | undefined {
    return activePersonalityOf({
      choice: this.choice,
      personalities: this.personalities,
      defaults: this.defaults,
      model: this.model,
    });
  }
}
