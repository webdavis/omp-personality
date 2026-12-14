import { REVIEW_INSTRUCTIONS } from "../../src/eval/eval-instructions.ts";
import type { ModelConnection } from "../../src/eval/model-connection.ts";
import type { Personality } from "../../src/personality/personality.ts";

export class ModelConnectionFake implements ModelConnection {
  readonly model = "anthropic/claude-opus-4-5";
  readonly judge = "openai/gpt-5";
  readonly calls: ({ ask: string; message: string } | { askAs: string; message: string })[] = [];
  review = "- No findings.";
  reply = "Renamed it here.";
  verdict = "4 - Short and plain.";
  closed = false;
  cancelAfter = Infinity;
  failAt = Infinity;

  async ask(systemPrompt: string, message: string): Promise<string> {
    this.calls.push({ ask: systemPrompt, message });
    this.failIfDue();
    return systemPrompt === REVIEW_INSTRUCTIONS ? this.review : this.verdict;
  }

  async askAs(personality: Personality, message: string): Promise<string> {
    this.calls.push({ askAs: personality.name, message });
    this.failIfDue();
    return this.reply;
  }

  cancelled(): boolean {
    return this.calls.length >= this.cancelAfter;
  }

  close(): void {
    this.closed = true;
  }

  private failIfDue(): void {
    if (this.calls.length === this.failAt) throw new Error("overloaded");
  }
}
