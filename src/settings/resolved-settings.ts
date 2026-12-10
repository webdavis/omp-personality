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
  const defaults: Defaults = {};
  if (user.stored.default !== undefined) defaults.user = user.stored.default as string;
  if (project.stored.default !== undefined) defaults.project = project.stored.default as string;
  return { defaults, notices: [] };
}
