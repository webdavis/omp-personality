import type { ExtensionTheme, ExtensionUIContext, ExtensionUISelectItem } from "@oh-my-pi/pi-coding-agent";

export class UISpy implements Pick<ExtensionUIContext, "notify" | "setStatus" | "select"> {
  messages: object[] = [];
  selected: string | undefined = "terse";
  themeColors = ["accent", "success"];
  theme: Pick<ExtensionTheme, "fg" | "fgSgr"> = {
    fg: (color, text) => `<${color}>${text}</${color}>`,
    fgSgr: (color) => {
      if (!this.themeColors.includes(color)) throw new Error(`Unknown theme color: ${color}`);
      return `<${color}>`;
    },
  };

  notify(message: string, type?: "info" | "warning" | "error"): void {
    this.messages.push({ notify: [message, type] });
  }

  setStatus(key: string, text: string | undefined): void {
    this.messages.push({ setStatus: [key, text] });
  }

  async select(title: string, options: ExtensionUISelectItem[]): Promise<string | undefined> {
    this.messages.push({ select: [title, options] });
    return this.selected;
  }
}
