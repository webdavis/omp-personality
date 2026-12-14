import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { DocumentView } from "../presentation/document-view.ts";

export class OmpDocumentView implements DocumentView {
  constructor(private readonly omp: Pick<ExtensionAPI, "sendMessage">) {}

  show(markdown: string): void {
    this.omp.sendMessage({ customType: "omp-personality", content: markdown, display: true, excludeFromContext: true });
  }
}
