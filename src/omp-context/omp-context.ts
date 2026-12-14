import type { ExtensionContext } from "@oh-my-pi/pi-coding-agent";

export class OmpContext {
  private context: ExtensionContext | undefined;

  update(context: ExtensionContext): void {
    this.context = context;
  }

  current(): ExtensionContext {
    return this.context!;
  }
}
