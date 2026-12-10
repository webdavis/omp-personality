import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";

export class UISpy implements Pick<ExtensionUIContext, "notify"> {
  messages: object[] = [];

  notify(message: string, type?: "info" | "warning" | "error"): void {
    this.messages.push({ notify: [message, type] });
  }
}
