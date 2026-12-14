type Handler = (event: never, ctx: never) => unknown;

export class OmpFake {
  readonly notifications: { text: string; type: string | undefined }[] = [];
  agentKind: "main" | "sub" = "main";
  cwd = "/repo";
  private readonly handlers = new Map<string, Handler>();

  on = (event: string, handler: Handler): void => {
    this.handlers.set(event, handler);
  };

  async emit(event: string, payload: object = {}): Promise<unknown> {
    return this.handlers.get(event)?.({ type: event, ...payload } as never, this.context() as never);
  }

  context() {
    return {
      cwd: this.cwd,
      agent: { kind: this.agentKind, id: "Main", name: "main" },
      ui: {
        notify: (text: string, type?: string) => {
          this.notifications.push({ text, type });
        },
      },
    };
  }
}
