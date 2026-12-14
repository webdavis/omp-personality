export class ReplyLengthMeter {
  private words = 0;

  count(reply: string): void {
    this.words = reply.split(/\s+/).filter(Boolean).length;
  }

  average(_over: number): number | undefined {
    return this.words;
  }
}
