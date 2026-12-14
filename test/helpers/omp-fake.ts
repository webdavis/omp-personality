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
  status: string | undefined;
  hasUI = true;
  picked: string | undefined;
  confirms: boolean | undefined;
  readonly questions: { title: string; message: string }[] = [];
  readonly selects: { title: string; options: unknown[]; dialog?: unknown }[] = [];
  themeColors = ["accent", "success"];
  model: { provider: string; id: string } | undefined = undefined;
  auth: { ok: true; apiKey?: string; headers?: Record<string, string> } | { ok: false; error: string } = {
    ok: true,
    apiKey: "key",
    headers: { "x-team": "core" },
  };
  readonly auths: Record<string, OmpFake["auth"]> = {};
  readonly knownModels: { provider: string; id: string }[] = [];
  systemPrompt = ["You are omp.\n\n# Personality\nomp's own.", "the next part"];
  readonly terminalInputs: ((data: string) => unknown)[] = [];
  readonly entries: { type: string; customType?: string; data?: unknown }[] = [];
  private readonly handlers = new Map<string, Handler[]>();
  private readonly commands = new Map<string, CommandOptions>();

  on = (event: string, handler: Handler): void => {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler]);
  };

  readonly sent: unknown[] = [];

  sendMessage = (message: unknown, options?: unknown): void => {
    this.sent.push(options === undefined ? message : { message, options });
  };

  appendEntry = (customType: string, data?: unknown): void => {
    this.entries.push({ type: "custom", customType, data });
  };

  registerCommand = (name: string, options: CommandOptions): void => {
    this.commands.set(name, options);
  };

  async emit(event: string, payload: object = {}): Promise<unknown> {
    let result: unknown;
    for (const handler of this.handlers.get(event) ?? [])
      result = (await handler({ type: event, ...payload } as never, this.context() as never)) ?? result;
    return result;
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
      hasUI: this.hasUI,
      model: this.model,
      agent: { kind: this.agentKind, id: "Main", name: "main" },
      sessionManager: { getBranch: () => this.entries },
      modelRegistry: {
        getApiKeyAndHeaders: async ({ provider }: { provider: string }) => this.auths[provider] ?? this.auth,
        find: (provider: string, id: string) =>
          this.knownModels.find((model) => model.provider === provider && model.id === id),
      },
      getSystemPrompt: () => this.systemPrompt,
      ui: {
        onTerminalInput: (handler: (data: string) => unknown) => {
          this.terminalInputs.push(handler);
          return () => this.terminalInputs.splice(this.terminalInputs.indexOf(handler), 1);
        },
        notify: (text: string, type?: string) => {
          this.notifications.push({ text, type });
        },
        custom: (
          factory: (host: unknown, theme: unknown, keybindings: unknown, done: (value: unknown) => void) => unknown,
        ) =>
          new Promise((done) => {
            factory({ suspend: async (task: () => unknown) => task() }, undefined, undefined, done);
          }),
        confirm: async (title: string, message: string) => {
          this.questions.push({ title, message });
          return this.confirms ?? false;
        },
        select: async (title: string, options: unknown[], dialog?: unknown) => {
          this.selects.push({ title, options, ...(dialog !== undefined && { dialog }) });
          return this.picked;
        },
        setStatus: (key: string, text: string | undefined) => {
          if (key === "omp-personality") this.status = text;
        },
        theme: {
          fg: (color: string, text: string) => `<${color}>${text}</${color}>`,
          fgSgr: (color: string) => {
            if (!this.themeColors.includes(color)) throw new Error(`Unknown theme color: ${color}`);
            return "";
          },
        },
      },
    };
  }
}
