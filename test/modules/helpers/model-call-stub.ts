import type { ConnectProblem } from "../../../src/eval/connect-problem.ts";
import type { ModelCall } from "../../../src/eval/model-call.ts";
import type { ModelConnection } from "../../../src/eval/model-connection.ts";

export class ModelCallStub implements ModelCall {
  constructor(private readonly connection: ModelConnection | ConnectProblem) {}

  async connect(): Promise<ModelConnection | ConnectProblem> {
    return this.connection;
  }
}
