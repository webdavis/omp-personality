export interface ScoredReply {
  prompt: string;
  reply: string;
  words: number;
  score: number | undefined;
  reason: string;
}
