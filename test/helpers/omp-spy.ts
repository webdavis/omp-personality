type Handler = (event: never, ctx: never) => unknown;
type CommandOptions = {
  handler: (args: string, ctx: never) => unknown;
  getArgumentCompletions?: (prefix: string) => { value: string }[] | null;
};
type Entry = { type: string; customType?: string; data?: unknown };
type CustomFactory<T> = (
  host: { suspend: <R>(run: () => Promise<R>) => Promise<R> },
  theme: unknown,
  keybindings: unknown,
  done: (result: T) => void,
) => unknown;

export class OmpSpy {
  readonly notifications: string[] = [];
  status: string | undefined;
  entries: Entry[] = [];
  agentKind: "main" | "sub" = "main";
  cwd = "/repo";
  sessionId = "first";
  selected: string | undefined;
  model: { provider: string; id: string } | undefined;
  themeColors = ["accent", "success"];
  private readonly handlers = new Map<string, Handler>();
  private readonly commands = new Map<string, CommandOptions>();

  on = (event: string, handler: Handler): void => {
    this.handlers.set(event, handler);
  };

  registerCommand = (name: string, options: CommandOptions): void => {
    this.commands.set(name, options);
  };

  appendEntry = (customType: string, data?: unknown): void => {
    this.entries.push({ type: "custom", customType, data });
  };

  async emit(event: string, payload: object = {}): Promise<unknown> {
    return this.handlers.get(event)?.({ type: event, ...payload } as never, this.context() as never);
  }

  async runCommand(name: string, args = ""): Promise<void> {
    await this.commands.get(name)!.handler(args, this.context() as never);
  }

  completionsFor(name: string, prefix: string): string[] | undefined {
    return this.commands
      .get(name)!
      .getArgumentCompletions?.(prefix)
      ?.map(({ value }) => value);
  }

  private context() {
    return {
      cwd: this.cwd,
      hasUI: true,
      model: this.model,
      agent: { kind: this.agentKind, id: "Main", name: "main" },
      sessionManager: { getBranch: () => this.entries, getSessionId: () => this.sessionId },
      ui: {
        notify: (message: string) => {
          this.notifications.push(message);
        },
        setStatus: (_key: string, text: string | undefined) => {
          this.status = text;
        },
        select: async () => this.selected,
        custom: <T>(factory: CustomFactory<T>): Promise<T> => {
          const { promise, resolve } = Promise.withResolvers<T>();
          factory({ suspend: (run) => run() }, undefined, undefined, resolve);
          return promise;
        },
        theme: {
          fg: (color: string, text: string) => `<${color}>${text}</${color}>`,
          fgSgr: (color: string) => {
            if (!this.themeColors.includes(color)) throw new Error(`Unknown theme color: ${color}`);
            return `<${color}>`;
          },
        },
      },
    };
  }
}
