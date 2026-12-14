import type { ConnectProblem } from "../eval/connect-problem.ts";
import type { ModelCall } from "../eval/model-call.ts";
import type { ModelConnection } from "../eval/model-connection.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import { withPersonality } from "./personality-part.ts";
import { OmpModelConnection } from "./omp-model-connection.ts";
import type { ModelCompleter } from "./model-completer.ts";

export class OmpModelCall implements ModelCall {
  constructor(
    private readonly context: OmpContext,
    private readonly completer: ModelCompleter,
  ) {}

  async connect(): Promise<ModelConnection | ConnectProblem> {
    const context = this.context.current();
    const { model, modelRegistry } = context;
    if (!model) return { problem: "no model" };
    const systemPrompt = context.getSystemPrompt();
    if (!withPersonality(systemPrompt, "")) return { problem: "no personality part" };
    const auth = await modelRegistry.getApiKeyAndHeaders(model);
    if (!auth.ok) return { problem: "no auth", model: `${model.provider}/${model.id}`, reason: auth.error };
    return new OmpModelConnection(this.completer, model, auth, systemPrompt, context.ui);
  }
}
