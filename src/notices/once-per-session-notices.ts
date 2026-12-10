import type { Notices } from "./notices.ts";

export class OncePerSessionNotices implements Notices {
  private readonly warned = new Set<string>();

  constructor(private readonly notices: Notices) {}

  startSession(_session: string): void {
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
