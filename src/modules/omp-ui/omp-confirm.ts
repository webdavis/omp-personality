import type { Confirm } from "../command/confirm.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { Question } from "../presentation/question.ts";

export class OmpConfirm implements Confirm {
  constructor(private readonly context: OmpContext) {}

  ask({ title, message }: Question): Promise<boolean | "no screen"> {
    return this.context.current().ui.confirm(title, message);
  }
}
