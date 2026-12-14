import type { Review } from "./review.ts";
import type { ScoredReply } from "./scored-reply.ts";

export interface EvalResult {
  name: string;
  model: string;
  judge: string;
  review: Review | undefined;
  replies: ScoredReply[];
  stopped: string | undefined;
}
