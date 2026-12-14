type Handler = (event: never, ctx: never) => unknown;
type CommandOptions = {
  description?: string;
  handler: (args: string, ctx: never) => Promise<void>;
  getArgumentCompletions?: (prefix: string) => unknown;
};

export class OmpFake {
  readonly notifications: { text: string; type: string | undefined }[] = [];
  agentKind: "main" | "sub" = "main";
  cwd = "/repo";
  model: { provider: string; id: string } | undefined = undefined;
  readonly entries: { type: string; customType?: string; data?: unknown }[] = [];
  private readonly handlers = new Map<string, Handler>();
  private readonly commands = new Map<string, CommandOptions>();

  on = (event: string, handler: Handler): void => {
    this.handlers.set(event, handler);
  };

  appendEntry = (customType: string, data?: unknown): void => {
    this.entries.push({ type: "custom", customType, data });
  };

  registerCommand = (name: string, options: CommandOptions): void => {
    this.commands.set(name, options);
  };

  async emit(event: string, payload: object = {}): Promise<unknown> {
    return this.handlers.get(event)?.({ type: event, ...payload } as never, this.context() as never);
  }

  async runCommand(name: string, args: string): Promise<void> {
    await this.commands.get(name)!.handler(args, this.context() as never);
  }

  completionsFor(name: string, prefix: string): unknown {
    return this.commands.get(name)!.getArgumentCompletions?.(prefix);
  }

  context() {
    return {
      cwd: this.cwd,
      model: this.model,
      agent: { kind: this.agentKind, id: "Main", name: "main" },
      sessionManager: { getBranch: () => this.entries },
      ui: {
        notify: (text: string, type?: string) => {
          this.notifications.push({ text, type });
        },
      },
    };
  }
}
