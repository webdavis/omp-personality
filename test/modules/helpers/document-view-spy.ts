import type { DocumentView } from "../../../src/presentation/document-view.ts";

export class DocumentViewSpy implements DocumentView {
  readonly documents: string[] = [];

  show(markdown: string): void {
    this.documents.push(markdown);
  }
}
