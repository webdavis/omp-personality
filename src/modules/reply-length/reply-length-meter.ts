export class ReplyLengthMeter {
  private readonly lengths: number[] = [];

  count(reply: string): void {
    this.lengths.push(reply.split(/\s+/).filter(Boolean).length);
  }

  average(_over: number): number | undefined {
    return Math.round(this.lengths.reduce((sum, length) => sum + length, 0) / this.lengths.length);
  }
}
