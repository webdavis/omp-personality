import type { News, Problem } from "./notice.ts";

export interface Notices {
  info(news: News): void;
  warn(problem: Problem): void;
}
