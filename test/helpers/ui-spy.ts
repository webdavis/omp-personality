import type {
  ExtensionCustomFactory,
  ExtensionTheme,
  ExtensionUIContext,
  ExtensionUISelectItem,
} from "@oh-my-pi/pi-coding-agent";

export class UISpy implements Pick<ExtensionUIContext, "notify" | "setStatus" | "select" | "custom"> {
  messages: (object | string)[] = [];
  selected: string | undefined = "terse";
  hasScreen = true;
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

  custom<T>(factory: ExtensionCustomFactory<T>): Promise<T> {
    if (!this.hasScreen) return Promise.resolve(undefined as T);
    this.messages.push("custom");
    const host = {
      requestRender: () => {},
      size: () => ({ columns: 80, rows: 24 }),
      suspend: <R>(run: () => Promise<R>) => {
        this.messages.push("suspend");
        return run();
      },
    };
    const { promise, resolve } = Promise.withResolvers<T>();
    void factory(host, this.theme as never, {} as never, resolve);
    return promise;
  }
}
