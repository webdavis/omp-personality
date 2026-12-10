export function wordsIn(reply: string): number {
  return reply.split(/\s+/).filter(Boolean).length;
}
