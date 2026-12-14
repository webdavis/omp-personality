import type { Scope } from "../personality/scope.ts";
import type { ChooseOutput } from "./choose-output.ts";
import type { MessageView } from "./message-view.ts";

export class ChoosePresenter implements ChooseOutput {
  constructor(private readonly view: MessageView) {}

  chosen(name: string, scope?: Scope): void {
    if (scope === "project") return this.view.info(`omp-personality: ${name} is now this project's personality.`);
    if (scope === "user") return this.view.info(`omp-personality: ${name} is now your personality in every project.`);
    this.view.info(`omp-personality: ${name} is now set for this session.`);
  }

  reserved(name: string): void {
    this.view.warn(`omp-personality: ${name} is a /personality subcommand, so it cannot name a personality.`);
  }

  unknown(name: string, names: readonly string[]): void {
    this.view.warn(`omp-personality: there is no personality named "${name}". Choose one of: ${names.join(", ")}.`);
  }
}
