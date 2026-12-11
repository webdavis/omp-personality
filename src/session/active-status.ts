import type { ResolvedSettings } from "../settings/resolved-settings.ts";

export interface ActiveStatus {
  started(settings: ResolvedSettings, name: string | undefined): void;
  personalityChanged(name: string | undefined): void;
  replyCounted(words: number): void;
}
