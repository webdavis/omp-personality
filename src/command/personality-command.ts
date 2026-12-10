import type { Personality } from "../catalog/personality.ts";
import { PICKER_TITLE } from "../notices/notice-text.ts";
import type { Notices } from "../notices/notices.ts";
import { type CommandInput, commandInputOf } from "./command-input.ts";
import type { Editor } from "./editor.ts";
import type { Personalities } from "./personalities.ts";
import type { Picker } from "./picker.ts";

export class PersonalityCommand {
  constructor(
    private readonly personalities: Personalities,
    private readonly notices: Notices,
    private readonly picker: Picker,
    private readonly editor: Editor,
  ) {}

  async run(args: string): Promise<void> {
    if (args.trim() === "") return this.pick();
    return this.apply(
      commandInputOf(
        args,
        this.personalities.all().map(({ name }) => name),
      ),
    );
  }

  private async apply(input: CommandInput): Promise<void> {
    if ("off" in input) {
      this.personalities.off();
      if (input.save) await this.personalities.saveDefault(input.save, undefined);
      return this.notices.info({ kind: "off", cleared: input.save });
    }
    if ("on" in input) {
      const restored = this.personalities.on();
      if (restored) return this.notices.info({ kind: "applies", name: restored });
      return this.notices.warn({ kind: "nothing to turn on" });
    }
    if ("show" in input) return this.show(this.personalities.active());
    if ("edit" in input) return this.edit(input.edit);
    if ("problem" in input) return this.notices.warn(input.problem);
    this.personalities.choose(input.name);
    if (input.save) await this.personalities.saveDefault(input.save, input.name);
    this.notices.info({ kind: "applies", name: input.name, savedAs: input.save });
  }

  private show(active: Personality | undefined): void {
    if (!active) return this.notices.info({ kind: "off in use" });
    this.notices.info({ kind: "in use", name: active.name, path: active.path, text: active.text });
  }

  private async edit(name: string): Promise<void> {
    const path = await this.personalities.editablePathOf(name);
    const opened = await this.editor.open(path);
    if ("problem" in opened) return this.notices.warn(opened.problem);
    const problems = await this.personalities.reload();
    const problem = problems.find((each) => "path" in each && each.path === path);
    if (problem) return this.notices.warn(problem);
    this.notices.info({ kind: "closed", name, path });
  }

  private async pick(): Promise<void> {
    const options = this.personalities
      .all()
      .map(({ name, description }) => ({ label: name, description, value: { name } }));
    const picked = await this.picker.pick<CommandInput>(PICKER_TITLE, [
      ...options,
      { label: "omp's own personality", value: { off: true } },
    ]);
    if (picked) await this.apply(picked);
  }
}
