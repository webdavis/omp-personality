import type { ConnectProblem } from "./connect-problem.ts";
import type { ModelConnection } from "./model-connection.ts";

export interface ModelCall {
  connect(): Promise<ModelConnection | ConnectProblem>;
}
