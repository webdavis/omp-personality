import type { Personality } from "../catalog/personality.ts";
import type { Notices } from "../notices/notices.ts";
import { commandInputOf } from "./command-input.ts";
import type { Editor } from "./editor.ts";
import { DEFAULT_OF_SCOPE } from "../settings/settings.ts";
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
    const input = commandInputOf(
      args,
      this.personalities.all().map(({ name }) => name),
    );
    if ("off" in input) {
      this.personalities.off();
      if (input.save) await this.personalities.saveDefault(input.save, undefined);
      const cleared = input.save ? `, and ${DEFAULT_OF_SCOPE[input.save]} is cleared` : "";
      return this.notices.info(`omp-personality: off. omp's own personality applies from your next message${cleared}.`);
    }
    if ("on" in input) {
      const restored = this.personalities.on();
      if (restored) return this.applies(restored);
      return this.notices.warn("omp-personality: no personality was on before, so nothing changes.");
    }
    if ("show" in input) return this.show(this.personalities.active());
    if ("edit" in input) return this.edit(input.edit);
    if ("problem" in input) return this.notices.warn(input.problem);
    this.personalities.choose(input.name);
    if (input.save) await this.personalities.saveDefault(input.save, input.name);
    this.applies(input.name, input.save ? `, and is now ${DEFAULT_OF_SCOPE[input.save]}` : "");
  }

  private applies(name: string, saved = ""): void {
    this.notices.info(`omp-personality: ${name} applies from your next message${saved}.`);
  }

  private show(active: Personality | undefined): void {
    if (!active) return this.notices.info("omp-personality: off. omp's own personality is in use.");
    this.notices.info(`omp-personality: ${active.name} is in use, from ${active.path}:\n\n${active.text}`);
  }

  private async edit(name: string): Promise<void> {
    const path = await this.personalities.editablePathOf(name);
    const opened = await this.editor.open(path);
    if ("problem" in opened) return this.notices.warn(opened.problem);
    const problems = await this.personalities.reload();
    const problem = problems.find((each) => each.startsWith(`omp-personality: ${path} `));
    if (problem) return this.notices.warn(problem);
    this.notices.info(`omp-personality: closed ${path}. Changes to ${name} apply from your next message.`);
  }

  private async pick(): Promise<void> {
    const options = this.personalities.all().map(({ name, description }) => ({ label: name, description }));
    const picked = await this.picker.pick("omp-personality: choose a personality for this session", [
      ...options,
      { label: "off", description: "omp's own personality" },
    ]);
    if (picked) await this.run(picked);
  }
}
