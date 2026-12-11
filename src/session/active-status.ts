import type { StatusSettings } from "../settings/resolved-settings.ts";

export interface ActiveStatus {
  show(name: string | undefined, settings: StatusSettings): void;
}
