import type { Scope } from "../personality/scope.ts";

export interface OffOutput {
  off(): void;
  cleared(scope: Scope): void;
  nothingSaved(scope: Scope): void;
}
