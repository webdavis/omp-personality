import type { ModelClaim } from "./model-claim.ts";

export interface ModelLists {
  claims(): ModelClaim[];
}
