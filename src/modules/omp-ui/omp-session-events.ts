import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { OmpContext } from "../omp-context/omp-context.ts";

export class OmpSessionEvents {
  constructor(private readonly context: OmpContext) {}

  register(omp: Pick<ExtensionAPI, "on">): void {
    omp.on("session_start", (_event, ctx) => {
      this.context.update(ctx);
    });
  }
}
