import type { Api, AssistantMessage, Context, Model, SimpleStreamOptions } from "@oh-my-pi/pi-ai";
import type { ModelCompleter } from "../../../src/omp-ui/model-completer.ts";

export class ModelCompleterSpy implements ModelCompleter {
  readonly calls: { model: Model<Api>; context: Context; options: SimpleStreamOptions | undefined }[] = [];
  readonly replies: string[] = [];
  reply: Partial<AssistantMessage> = { content: [{ type: "text", text: "Renamed it." }], stopReason: "stop" };

  async completeSimple(model: Model<Api>, context: Context, options?: SimpleStreamOptions): Promise<AssistantMessage> {
    this.calls.push({ model, context, options });
    const text = this.replies.shift();
    if (text === undefined) return this.reply as AssistantMessage;
    return { content: [{ type: "text", text }], stopReason: "stop" } as AssistantMessage;
  }
}
