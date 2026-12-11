import type { Notices } from "../notices/notices.ts";
import { commandInputOf } from "./command-input.ts";
import type { Personalities } from "./personalities.ts";

export class PersonalityCommand {
  constructor(
    private readonly personalities: Personalities,
    private readonly notices: Notices,
  ) {}

  async run(args: string): Promise<void> {
    const input = commandInputOf(args, this.personalities.names());
    if ("off" in input) {
      this.personalities.off();
      return this.notices.info("omp-personality: off. omp's own personality applies from your next message.");
    }
    if ("on" in input) {
      const restored = this.personalities.on();
      if (restored) return this.applies(restored);
      return this.notices.warn("omp-personality: no personality was on before, so nothing changes.");
    }
    if ("problem" in input) return this.notices.warn(input.problem);
    this.personalities.choose(input.name);
    this.applies(input.name);
  }

  private applies(name: string): void {
    this.notices.info(`omp-personality: ${name} applies from your next message.`);
  }
}
