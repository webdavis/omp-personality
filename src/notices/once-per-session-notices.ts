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

  info(message: string): void {
    this.notices.info(message);
  }

  warn(message: string): void {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    this.notices.warn(message);
  }
}
