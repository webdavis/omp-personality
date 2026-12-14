import type { Scope } from "../personality/scope.ts";

export interface ChooseOutput {
  chosen(name: string, scope?: Scope): void;
  unknown(name: string, names: readonly string[]): void;
  reserved(name: string): void;
}
