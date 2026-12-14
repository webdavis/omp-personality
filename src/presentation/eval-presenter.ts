import type { EvalOutcome } from "../eval/eval-outcome.ts";
import type { EvalResult } from "../eval/eval-result.ts";
import type { ScoredReply } from "../eval/scored-reply.ts";
import type { DocumentView } from "./document-view.ts";
import type { EvalOutput } from "./eval-output.ts";
import type { MessageView } from "./message-view.ts";

export class EvalPresenter implements EvalOutput {
  constructor(
    private readonly view: MessageView,
    private readonly documents: DocumentView,
  ) {}

  starting(name: string, model: string, judge: string, prompts: number): void {
    const calls =
      model === judge ? callsTo(1 + 2 * prompts, model) : `${callsTo(prompts, model)}, ${callsTo(prompts + 1, judge)}`;
    this.view.info(`omp-personality: evaluating ${name} with ${calls}, one at a time. Press Esc to stop.`);
  }

  unknown(name: string, names: readonly string[]): void {
    this.view.warn(
      `omp-personality: there is no personality named "${name}" to evaluate. Choose one of: ${names.join(", ")}.`,
    );
  }

  report(outcome: EvalOutcome): void {
    if ("problem" in outcome) {
      if (outcome.problem === "bad limit")
        this.view.warn(
          `omp-personality: --limit must be a whole number from 1 to ${outcome.most}, so the eval does not run.`,
        );
      if (outcome.problem === "unknown judge")
        this.view.warn(
          `omp-personality: the evalJudgeModel setting names "${outcome.judge}", a model omp does not know, so the eval cannot run. Use provider/id, or remove the setting to judge with the model in use.`,
        );
      if (outcome.problem === "no model")
        this.view.warn("omp-personality: omp has no model in use, so the eval cannot run.");
      if (outcome.problem === "no auth")
        this.view.warn(`omp-personality: omp cannot reach ${outcome.model}, so the eval cannot run: ${outcome.reason}`);
      if (outcome.problem === "no personality part")
        this.view.warn(
          "omp-personality: omp's system prompt has no # Personality part to swap, so the eval cannot run.",
        );
      return;
    }
    this.documents.show(documentOf(outcome));
  }
}

function documentOf({ name, model, judge, review, replies, stopped }: EvalResult): string {
  return [
    `# Eval: ${name}`,
    model === judge ? `Model: \`${model}\`.` : `Model: \`${model}\`. Judge: \`${judge}\`.`,
    ...(stopped ? [`Stopped early: ${stopped}. Only the parts that finished are here.`] : []),
    "## Review",
    ...(review
      ? [
          `Reminder: ${review.reminder ? "present" : "missing"}. Instructions: ${review.instructionWords} words.`,
          review.findings,
        ]
      : ["The review did not finish."]),
    ...(replies.length > 0 ? ["## Replies", tableOf(replies), averagesOf(replies), ...replies.map(foldOf)] : []),
  ].join("\n\n");
}

function tableOf(replies: ScoredReply[]): string {
  const rows = replies.map(
    ({ prompt, words, score, reason }) => `| ${cell(prompt)} | ${words} | ${score ?? "-"} | ${cell(reason)} |`,
  );
  return ["| Prompt | Words | Score | Reason |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

function averagesOf(replies: ScoredReply[]): string {
  const scores = replies.flatMap(({ score }) => (score === undefined ? [] : [score]));
  const words = Math.round(replies.reduce((sum, reply) => sum + reply.words, 0) / replies.length);
  if (scores.length === 0) return `Average: ${words} words, no score.`;
  const score = scores.reduce((sum, each) => sum + each, 0) / scores.length;
  return `Average: ${words} words, score ${Math.round(score * 10) / 10} of 5.`;
}

function cell(text: string): string {
  return text.replaceAll("|", "\\|").replaceAll("\n", " ");
}

function callsTo(count: number, model: string): string {
  return `${count} ${count === 1 ? "call" : "calls"} to ${model}`;
}

function foldOf({ prompt, reply, score, reason }: ScoredReply): string {
  const verdict = score === undefined ? "no score" : `${score} of 5`;
  return [
    `<details><summary>${prompt.replaceAll("\n", " ")}</summary>`,
    reply,
    `Judge: ${verdict}.${reason ? ` ${reason}` : ""}`,
    "</details>",
  ].join("\n\n");
}
