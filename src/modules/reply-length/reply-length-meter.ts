export class ReplyLengthMeter {
  private readonly lengths: number[] = [];

  count(reply: string): void {
    this.lengths.push(reply.split(/\s+/).filter(Boolean).length);
  }

  average(over: number): number | undefined {
    const last = this.lengths.slice(-over);
    if (last.length === 0) return undefined;
    return Math.round(last.reduce((sum, length) => sum + length, 0) / last.length);
  }
}
