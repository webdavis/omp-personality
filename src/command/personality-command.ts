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
    if (!("name" in input)) return;
    this.personalities.choose(input.name);
    this.notices.info(`omp-personality: ${input.name} applies from your next message.`);
  }
}
