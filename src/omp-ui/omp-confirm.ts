import type { Confirm } from "../command/confirm.ts";
import type { OmpContext } from "../omp-context/omp-context.ts";
import type { Question } from "../presentation/question.ts";

export class OmpConfirm implements Confirm {
  constructor(private readonly context: OmpContext) {}

  async ask({ title, message }: Question): Promise<boolean | "no screen"> {
    const { hasUI, ui } = this.context.current();
    if (!hasUI) return "no screen";
    return ui.confirm(title, message);
  }
}
