import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { Resettable } from "./resettable.ts";

export class OmpSessionEvents {
  constructor(
    private readonly context: OmpContext,
    private readonly resets: Resettable[],
  ) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("session_start", (_event, ctx) => this.started(ctx));
    omp.on("session_switch", (_event, ctx) => this.started(ctx));
    omp.on("session_branch", (_event, ctx) => this.changed(ctx));
    omp.on("session_tree", (_event, ctx) => this.changed(ctx));
    omp.on("session_shutdown", (_event, ctx) => this.changed(ctx));
  }

  private started(ctx: ExtensionContext): void {
    if (ctx.agent.kind !== "main") return;
    this.changed(ctx);
    for (const resettable of this.resets) resettable.reset();
  }

  private changed(ctx: ExtensionContext): void {
    if (ctx.agent.kind !== "main") return;
    this.context.update(ctx);
  }
}
