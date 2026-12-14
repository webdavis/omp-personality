import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { ReplyCount } from "./reply-count.ts";
import type { StatusRefresh } from "./status-refresh.ts";

export class OmpReplyCounter {
  constructor(
    private readonly context: OmpContext,
    private readonly meter: ReplyCount,
    private readonly status: StatusRefresh,
  ) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("agent_end", async ({ messages, willContinue }, ctx) => {
      if (ctx.agent.kind !== "main") return;
      this.context.update(ctx);
      const reply = willContinue ? undefined : messages.findLast((message) => message.role === "assistant");
      if (reply && reply.stopReason !== "error" && reply.stopReason !== "aborted")
        this.meter.count(reply.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("\n"));
      await this.status.refresh();
    });
  }
}
