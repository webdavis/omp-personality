import type { Api, Model } from "@oh-my-pi/pi-ai";
import type { ModelRegistry } from "@oh-my-pi/pi-coding-agent";
import type { ConnectProblem } from "../eval/connect-problem.ts";
import type { ModelCall } from "../eval/model-call.ts";
import type { ModelConnection } from "../eval/model-connection.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import { withPersonality } from "./personality-part.ts";
import { OmpModelConnection } from "./omp-model-connection.ts";
import type { ModelCompleter } from "./model-completer.ts";
import { PLUGIN } from "./plugin-name.ts";
import type { UserPluginSettings } from "./user-plugin-settings.ts";

export class OmpModelCall implements ModelCall {
  constructor(
    private readonly context: OmpContext,
    private readonly completer: ModelCompleter,
    private readonly settings: UserPluginSettings,
  ) {}

  async connect(): Promise<ModelConnection | ConnectProblem> {
    const context = this.context.current();
    const { model, modelRegistry } = context;
    if (!model) return { problem: "no model" };
    const systemPrompt = context.getSystemPrompt();
    if (!withPersonality(systemPrompt, "")) return { problem: "no personality part" };
    const auth = await modelRegistry.getApiKeyAndHeaders(model);
    if (!auth.ok) return { problem: "no auth", model: `${model.provider}/${model.id}`, reason: auth.error };
    const { evalJudgeModel } = await this.settings.read(PLUGIN);
    const named = typeof evalJudgeModel === "string" && evalJudgeModel !== "" ? evalJudgeModel : undefined;
    const judge = named === undefined ? model : findModel(modelRegistry, named);
    if (!judge) return { problem: "unknown judge", judge: named! };
    const judgeAuth = await modelRegistry.getApiKeyAndHeaders(judge);
    if (!judgeAuth.ok) return { problem: "no auth", model: `${judge.provider}/${judge.id}`, reason: judgeAuth.error };
    return new OmpModelConnection(
      this.completer,
      { model, auth },
      { model: judge, auth: judgeAuth },
      systemPrompt,
      context.ui,
    );
  }
}

function findModel(registry: ModelRegistry, named: string): Model<Api> | undefined {
  const [provider = "", ...id] = named.split("/");
  return id.length === 0 ? undefined : registry.find(provider, id.join("/"));
}
