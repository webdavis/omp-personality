import type { Message } from "@oh-my-pi/pi-ai";
import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { NO_TOOLS_INSTRUCTIONS } from "../eval/eval-instructions.ts";
import type { ModelConnection } from "../eval/model-connection.ts";
import type { Personality } from "../personality/personality.ts";
import { withPersonality } from "./personality-part.ts";
import type { ModelCompleter } from "./model-completer.ts";
import type { AuthedModel } from "./authed-model.ts";

const ESCAPE = /^\x1b(\[27u)?$/;

export class OmpModelConnection implements ModelConnection {
  readonly model: string;
  readonly judge: string;
  private readonly cancel = new AbortController();
  private readonly stopListening: () => void;

  constructor(
    private readonly completer: ModelCompleter,
    private readonly replier: AuthedModel,
    private readonly judger: AuthedModel,
    private readonly systemPrompt: readonly string[],
    input: Pick<ExtensionUIContext, "onTerminalInput">,
  ) {
    this.model = nameOf(replier);
    this.judge = nameOf(judger);
    this.stopListening = input.onTerminalInput((data) => {
      if (!ESCAPE.test(data)) return undefined;
      this.cancel.abort();
      return { consume: true };
    });
  }

  async ask(systemPrompt: string, message: string): Promise<string> {
    return this.complete(this.judger, [systemPrompt], [{ role: "user", content: message, timestamp: Date.now() }]);
  }

  async askAs({ instructions, reminder }: Personality, message: string): Promise<string> {
    const timestamp = Date.now();
    return this.complete(
      this.replier,
      [...withPersonality(this.systemPrompt, instructions)!, NO_TOOLS_INSTRUCTIONS],
      [
        { role: "user", content: message, timestamp },
        ...(reminder ? [{ role: "developer" as const, content: reminder, timestamp }] : []),
      ],
    );
  }

  private async complete({ model, auth }: AuthedModel, systemPrompt: string[], messages: Message[]): Promise<string> {
    const reply = await this.completer.completeSimple(
      model,
      { systemPrompt, messages },
      { apiKey: auth.apiKey, headers: auth.headers, signal: this.cancel.signal },
    );
    if (reply.stopReason !== "stop") throw new Error(reply.errorMessage ?? reply.stopReason);
    return reply.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("");
  }

  cancelled(): boolean {
    return this.cancel.signal.aborted;
  }

  close(): void {
    this.stopListening();
  }
}

function nameOf({ model }: AuthedModel): string {
  return `${model.provider}/${model.id}`;
}
