export const SETTING_NAMES = ["default"] as const;

export interface StoredSettings {
  stored: Record<string, unknown>;
  from: string;
}

export interface Defaults {
  user?: string;
  project?: string;
}

export interface ResolvedSettings {
  defaults: Defaults;
  notices: string[];
}

export function resolvedSettingsOf(user: StoredSettings, project: StoredSettings): ResolvedSettings {
  const notices: string[] = [];
  const nameIn = ({ stored, from }: StoredSettings): string | undefined => {
    const value = stored.default;
    if (value === undefined || (typeof value === "string" && value !== "")) return value;
    notices.push(`omp-personality: default in ${from} must be a personality's name, so it is skipped.`);
  };
  const defaults: Defaults = {};
  const userDefault = nameIn(user);
  const projectDefault = nameIn(project);
  if (userDefault !== undefined) defaults.user = userDefault;
  if (projectDefault !== undefined) defaults.project = projectDefault;
  return { defaults, notices };
}
