const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

export class ReplyLengthMeter {
  private lengths: number[] = [];

  count(reply: string): void {
    this.lengths.push(proseOf(reply).split(/\s+/).filter(Boolean).length);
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

function proseOf(reply: string): string {
  const prose: string[] = [];
  let fence: string | undefined;
  for (const line of reply.split("\n")) {
    const [, marker, rest = ""] = FENCE.exec(line) ?? [];
    if (fence === undefined) {
      if (marker) fence = marker;
      else prose.push(line);
    } else if (marker?.[0] === fence[0] && marker.length >= fence.length && rest.trim() === "") {
      fence = undefined;
    }
  }
  return prose.join("\n");
}
