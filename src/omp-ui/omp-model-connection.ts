import type { Api, Model } from "@oh-my-pi/pi-ai";
import type { ModelConnection } from "../eval/model-connection.ts";
import type { Personality } from "../personality/personality.ts";
import type { ModelCompleter } from "./model-completer.ts";
import type { RequestAuth } from "./request-auth.ts";

export class OmpModelConnection implements ModelConnection {
  readonly model: string;
  private readonly cancel = new AbortController();

  constructor(
    private readonly completer: ModelCompleter,
    private readonly target: Model<Api>,
    private readonly auth: RequestAuth,
  ) {
    this.model = `${target.provider}/${target.id}`;
  }

  async ask(systemPrompt: string, message: string): Promise<string> {
    const reply = await this.completer.completeSimple(
      this.target,
      { systemPrompt: [systemPrompt], messages: [{ role: "user", content: message, timestamp: Date.now() }] },
      { apiKey: this.auth.apiKey, headers: this.auth.headers, signal: this.cancel.signal },
    );
    return reply.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("");
  }

  async askAs(_personality: Personality, _message: string): Promise<string> {
    return "";
  }

  cancelled(): boolean {
    return false;
  }

  close(): void {}
}
