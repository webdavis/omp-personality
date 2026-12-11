export const REMINDER_MESSAGE = "omp-personality-reminder";

export interface Agent {
  agent: { kind: string };
}

export interface Reminder {
  customType: typeof REMINDER_MESSAGE;
  content: string;
  display: false;
}

export interface AgentStart {
  systemPrompt: string[] | undefined;
  message: Reminder | undefined;
}

export function forMainAgent<Event, Context extends Agent, Result>(
  hook: (event: Event, context: Context) => Result,
): (event: Event, context: Context) => Result | undefined {
  return (event, context) => (context.agent.kind === "main" ? hook(event, context) : undefined);
}

export function agentStartOf(systemPrompt: string[] | undefined, reminder: string | undefined): AgentStart | undefined {
  if (!systemPrompt && !reminder) return undefined;
  return {
    systemPrompt,
    message: reminder ? { customType: REMINDER_MESSAGE, content: reminder, display: false } : undefined,
  };
}
