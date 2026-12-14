import type { ReplyCount } from "../../../src/modules/omp-ui/reply-count.ts";

export class ReplyCountSpy implements ReplyCount {
  readonly replies: string[] = [];

  count(reply: string): void {
    this.replies.push(reply);
  }
}
