import { wordsIn } from "./words-in.ts";

export class ReplyLengthMeter {
  private lengths: number[] = [];

  count(reply: string): void {
    this.lengths.push(wordsIn(reply));
  }

  reset(): void {
    this.lengths = [];
  }

  average(over: number): number | undefined {
    const last = this.lengths.slice(-over);
    if (last.length === 0) return undefined;
    return Math.round(last.reduce((sum, length) => sum + length, 0) / last.length);
  }
}
