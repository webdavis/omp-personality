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

export function resolvedSettingsOf(_user: StoredSettings, _project: StoredSettings): ResolvedSettings {
  return { defaults: {}, notices: [] };
}
