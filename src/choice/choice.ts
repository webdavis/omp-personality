import { type Personality, SOURCES_FIRST_WINS } from "../catalog/personality.ts";
import type { Defaults } from "../settings/resolved-settings.ts";
import { DEFAULT_OF_SCOPE } from "../settings/settings.ts";

export const CHOICE_ENTRY = "omp-personality";

export type RecordedChoice = { name: string } | { off: true; previous?: string };

export interface ChoiceLog {
  record(choice: RecordedChoice): void;
}

export interface SessionEntry {
  type: string;
  customType?: string;
  data?: unknown;
}

export interface Candidates {
  personalities: readonly Personality[];
  defaults?: Defaults;
  model?: string;
}

export class Choice {
  static readonly NONE = new Choice(undefined);

  static restoredFrom(entries: readonly SessionEntry[]): Choice {
    const latest = entries.findLast(
      (entry) => entry.type === "custom" && entry.customType === CHOICE_ENTRY && isRecordedChoice(entry.data),
    );
    return new Choice(latest?.data as RecordedChoice | undefined);
  }

  private constructor(private readonly made: RecordedChoice | undefined) {}

  get chosen(): string | undefined {
    return this.made && "name" in this.made ? this.made.name : undefined;
  }

  choose(name: string): Choice {
    return new Choice({ name });
  }

  off(active: Personality | undefined): Choice {
    return new Choice({ off: true, previous: this.previous ?? active?.name });
  }

  on(): Choice | undefined {
    return this.previous ? this.choose(this.previous) : undefined;
  }

  recordIn(log: ChoiceLog): void {
    if (this.made) log.record(this.made);
  }

  activeIn({ personalities, defaults = {}, model }: Candidates): Personality | undefined {
    const named = (name: string | undefined) => personalities.find((personality) => personality.name === name);
    if (this.made) return named(this.chosen);
    for (const from of SOURCES_FIRST_WINS) {
      const active =
        personalities.find(
          ({ source, models = [] }) =>
            source === from && models.some((glob) => model !== undefined && matchesModel(glob, model)),
        ) ?? named(from === "bundled" ? undefined : defaults[from]);
      if (active) return active;
    }
    return undefined;
  }

  private get previous(): string | undefined {
    return this.made && "off" in this.made ? this.made.previous : undefined;
  }
}

export function missingDefaultsOf({ personalities, defaults = {} }: Candidates): string[] {
  return SOURCES_FIRST_WINS.flatMap((scope) => {
    if (scope === "bundled") return [];
    const name = defaults[scope];
    if (name === undefined || personalities.some((personality) => personality.name === name)) return [];
    return [`omp-personality: there is no personality named "${name}", so ${DEFAULT_OF_SCOPE[scope]} is skipped.`];
  });
}

function matchesModel(glob: string, model: string): boolean {
  const pattern = glob
    .split("*")
    .map((literal) => literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}$`).test(model);
}

function isRecordedChoice(data: unknown): boolean {
  const { name, off, previous } = (data ?? {}) as Record<string, unknown>;
  if (typeof data !== "object") return false;
  if (off === true) return previous === undefined || typeof previous === "string";
  return typeof name === "string";
}
