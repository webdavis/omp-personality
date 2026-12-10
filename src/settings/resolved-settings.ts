export const SETTING_NAMES = ["default", "showStatus"] as const;

export interface StoredSettings {
  stored: Record<string, unknown>;
  from: string;
}

export interface Defaults {
  user?: string;
  project?: string;
}

export interface StatusSettings {
  showStatus: boolean;
}

export interface ResolvedSettings {
  defaults: Defaults;
  status: StatusSettings;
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
  const showStatus = (project.stored.showStatus ?? user.stored.showStatus ?? true) as boolean;
  return { defaults, status: { showStatus }, notices };
}
