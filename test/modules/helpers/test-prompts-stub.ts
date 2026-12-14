import type { TestPrompts } from "../../../src/eval/test-prompts.ts";

export class TestPromptsStub implements TestPrompts {
  constructor(private readonly prompts: string[]) {}

  list(): string[] {
    return this.prompts;
  }
}
