import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";

export class OmpSessionEvents {
  constructor(private readonly context: OmpContext) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("session_start", (_event, ctx) => this.changed(ctx));
    omp.on("session_switch", (_event, ctx) => this.changed(ctx));
    omp.on("session_branch", (_event, ctx) => this.changed(ctx));
    omp.on("session_tree", (_event, ctx) => this.changed(ctx));
    omp.on("session_shutdown", (_event, ctx) => this.changed(ctx));
  }

  private changed(ctx: ExtensionContext): void {
    this.context.update(ctx);
  }
}
