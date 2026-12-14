export interface ScoredReply {
  prompt: string;
  words: number;
  score: number | undefined;
  reason: string;
}
