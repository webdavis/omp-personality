import type { News, Problem } from "./notice.ts";
import type { Notices } from "./notices.ts";

export class OncePerSessionNotices implements Notices {
  private readonly warned = new Set<string>();
  private session: string | undefined;

  constructor(private readonly notices: Notices) {}

  startSession(session: string): void {
    if (session === this.session) return;
    this.session = session;
    this.warned.clear();
  }

  info(news: News): void {
    this.notices.info(news);
  }

  warn(problem: Problem): void {
    const key = JSON.stringify(problem);
    if (this.warned.has(key)) return;
    this.warned.add(key);
    this.notices.warn(problem);
  }
}
