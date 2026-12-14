import type { Personality } from "../personality/personality.ts";
import { wordsIn } from "../reply-length/words-in.ts";
import type { PersonalityStore } from "../selection/personality-store.ts";
import { REVIEW_INSTRUCTIONS, SCORE_INSTRUCTIONS } from "./eval-instructions.ts";
import type { Evaluator } from "./evaluator.ts";
import type { EvalListener } from "./eval-listener.ts";
import type { EvalOutcome } from "./eval-outcome.ts";
import type { EvalResult } from "./eval-result.ts";
import type { ModelCall } from "./model-call.ts";
import type { ModelConnection } from "./model-connection.ts";
import type { ScoredReply } from "./scored-reply.ts";
import type { TestPrompts } from "./test-prompts.ts";

const DEFAULT_LIMIT = 5;

export class PersonalityEval implements Evaluator {
  constructor(
    private readonly store: PersonalityStore,
    private readonly model: ModelCall,
    private readonly prompts: TestPrompts,
  ) {}

  async run(name: string, wanted: number | undefined, listener: EvalListener): Promise<EvalOutcome> {
    const personality = await this.store.retrieve(name);
    if (!personality) return { problem: "unavailable" };
    const all = this.prompts.list();
    if (all.length === 0) return { problem: "no prompts" };
    const limit = wanted ?? Math.min(DEFAULT_LIMIT, all.length);
    if (!Number.isInteger(limit) || limit < 1 || limit > all.length) return { problem: "bad limit", most: all.length };
    const prompts = all.slice(0, limit);
    const connection = await this.model.connect();
    if ("problem" in connection) return connection;
    listener.starting(name, connection.model, connection.judge, prompts.length);
    const result: EvalResult = {
      name,
      model: connection.model,
      judge: connection.judge,
      review: undefined,
      replies: [],
      stopped: undefined,
    };
    try {
      await this.evaluate(personality, prompts, connection, result);
    } catch (error) {
      result.stopped = connection.cancelled() ? "cancelled" : (error as Error).message;
    } finally {
      connection.close();
    }
    return result;
  }

  private async evaluate(
    personality: Personality,
    prompts: string[],
    connection: ModelConnection,
    result: EvalResult,
  ): Promise<void> {
    result.review = {
      reminder: personality.reminder !== undefined,
      instructionWords: wordsIn(personality.instructions),
      findings: await connection.ask(REVIEW_INSTRUCTIONS, describe(personality)),
    };
    for (const prompt of prompts) {
      if (connection.cancelled()) return void (result.stopped = "cancelled");
      const reply = await connection.askAs(personality, prompt);
      const scored: ScoredReply = { prompt, reply, words: wordsIn(reply), score: undefined, reason: "" };
      result.replies.push(scored);
      if (connection.cancelled()) return void (result.stopped = "cancelled");
      const verdict = await connection.ask(
        SCORE_INSTRUCTIONS,
        `${describe(personality)}\n\n# Prompt\n${prompt}\n\n# Reply\n${reply}`,
      );
      Object.assign(scored, scoreOf(verdict));
    }
  }
}

function describe({ instructions, reminder }: Personality): string {
  return `# Instructions\n${instructions}\n\n# Reminder\n${reminder ?? "(none)"}`;
}

function scoreOf(verdict: string): { score: number | undefined; reason: string } {
  const scored = verdict.match(/^\s*([1-5])\s*-\s*(.*)/);
  if (scored) return { score: Number(scored[1]), reason: scored[2]!.trim() };
  return { score: undefined, reason: verdict.trim().split("\n")[0]! };
}
