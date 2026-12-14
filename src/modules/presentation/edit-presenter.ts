import type { EditOutput } from "./edit-output.ts";
import type { MessageView } from "./message-view.ts";

export class EditPresenter implements EditOutput {
  constructor(private readonly view: MessageView) {}

  closed(name: string, path: string): void {
    this.view.info(`omp-personality: closed ${path}. Changes to ${name} apply from your next message.`);
  }

  unknown(_name: string, _names: readonly string[]): void {}
}
