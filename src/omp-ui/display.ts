import type { StatusDisplay } from "../presentation/status-display.ts";

export interface Display extends StatusDisplay {
  replyLengthOver: number;
}
