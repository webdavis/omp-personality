import type { CatalogLoader } from "../catalog/catalog-loader.ts";
import type { Personality } from "../catalog/personality.ts";
import { activePersonalityOf } from "../choice/active-personality.ts";
import type { Choice } from "../choice/choice.ts";
import { withPersonality } from "../prompt/personality-block.ts";

export class PersonalitySession {
  private personalities: readonly Personality[] = [];
  private choice: Choice;

  constructor(private readonly catalog: CatalogLoader) {}

  async start(cwd: string): Promise<void> {
    this.personalities = (await this.catalog.load(cwd)).personalities;
  }

  choose(name: string): void {
    this.choice = { name };
  }

  off(): void {
    this.choice = { off: true };
  }

  systemPromptFor(systemPrompt: readonly string[]): string[] | undefined {
    const active = activePersonalityOf({ choice: this.choice, personalities: this.personalities });
    return active && withPersonality(systemPrompt, active.text);
  }
}
