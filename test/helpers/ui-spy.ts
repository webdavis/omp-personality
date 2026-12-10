import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";

export class UISpy implements Pick<ExtensionUIContext, "notify" | "setStatus"> {
  messages: object[] = [];
  theme: Pick<ExtensionTheme, "fg"> = {
    fg: (color, text) => `<${color}>${text}</${color}>`,
  };

  notify(message: string, type?: "info" | "warning" | "error"): void {
    this.messages.push({ notify: [message, type] });
  }

  setStatus(key: string, text: string | undefined): void {
    this.messages.push({ setStatus: [key, text] });
  }
}
