import type { Choice } from "./choice.ts";

export interface ChoiceLog {
  record(choice: Choice): void;
}
