import type { AgentEndEvent } from "@oh-my-pi/pi-coding-agent";

export function finalReplyOf(messages: AgentEndEvent["messages"]): string | undefined {
  const reply = messages.findLast((message) => message.role === "assistant");
  return reply?.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("\n");
}
