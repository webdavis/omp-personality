export function averageOf(lengths: readonly number[]): number | undefined {
  if (lengths.length === 0) return undefined;
  return Math.round(lengths.reduce((sum, length) => sum + length, 0) / lengths.length);
}

export function withReply(lengths: readonly number[], words: number, over: number): number[] {
  return [...lengths, words].slice(-over);
}
