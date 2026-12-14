import type { ReplyAverage } from "../../../src/modules/omp-ui/reply-average.ts";

export class ReplyAverageStub implements ReplyAverage {
  readonly overs: number[] = [];

  constructor(private readonly words: number | undefined) {}

  average(over: number): number | undefined {
    this.overs.push(over);
    return this.words;
  }
}
