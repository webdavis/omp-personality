import type { DocumentView } from "./document-view.ts";
import type { MessageView } from "./message-view.ts";
import type { ShowOutput } from "./show-output.ts";
import type { ShownPersonality } from "./shown-personality.ts";

export class ShowPresenter implements ShowOutput {
  constructor(
    private readonly view: MessageView,
    private readonly documents: DocumentView,
  ) {}

  inUse({ name, path, reminder, instructions }: ShownPersonality): void {
    const where = path ? `In use, from \`${path}\`.` : "In use.";
    const reminderLine = reminder ? [`**Reminder:** ${reminder}`] : [];
    this.documents.show([`# ${name}`, where, ...reminderLine, instructions].join("\n\n"));
  }

  ompsOwn(): void {
    this.view.info("omp-personality: omp's own personality is in use.");
  }
}
