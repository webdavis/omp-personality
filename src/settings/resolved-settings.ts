import type { Expected, Problem } from "../notices/notice.ts";

interface Setting<T> {
  isValid: (value: unknown) => value is T;
  expected: Expected;
  fallback: T;
}

const SETTINGS = {
  default: settingOf<string | undefined>(isName, "personality", undefined),
  showStatus: settingOf(isBoolean, "boolean", true),
  statusColor: settingOf(isName, "colour", "accent"),
  reminders: settingOf(isBoolean, "boolean", true),
  showReplyLength: settingOf(isBoolean, "boolean", true),
  replyLengthOver: settingOf(isCount, "count", 5),
};

type SettingName = keyof typeof SETTINGS;

type ValueOf<Name extends SettingName> = (typeof SETTINGS)[Name]["fallback"];

export const SETTING_NAMES = Object.keys(SETTINGS) as SettingName[];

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
  statusColor: string;
}

export interface ReplyLengthSettings {
  show: boolean;
  over: number;
}

export interface ResolvedSettings {
  defaults: Defaults;
  status: StatusSettings;
  reminders: boolean;
  replyLength: ReplyLengthSettings;
  problems: Problem[];
}

interface Scoped<T> {
  user: T | undefined;
  project: T | undefined;
  value: T;
}

type Resolution = { [Name in SettingName]: Scoped<ValueOf<Name>> };

export function resolvedSettingsOf(user: StoredSettings, project: StoredSettings): ResolvedSettings {
  const problems: Problem[] = [];
  const scoped = <Name extends SettingName>(name: Name): Scoped<ValueOf<Name>> => {
    const { isValid, expected, fallback } = SETTINGS[name] as Setting<ValueOf<Name>>;
    const valueIn = ({ stored, from }: StoredSettings): ValueOf<Name> | undefined => {
      const value = stored[name];
      if (value === undefined || isValid(value)) return value;
      problems.push({ kind: "invalid setting", setting: name, from, expected });
    };
    const values = { user: valueIn(user), project: valueIn(project) };
    return { ...values, value: values.project ?? values.user ?? fallback };
  };
  const resolved = Object.fromEntries(SETTING_NAMES.map((name) => [name, scoped(name)])) as Resolution;
  return {
    defaults: { user: resolved.default.user, project: resolved.default.project },
    status: { showStatus: resolved.showStatus.value, statusColor: resolved.statusColor.value },
    reminders: resolved.reminders.value,
    replyLength: { show: resolved.showReplyLength.value, over: resolved.replyLengthOver.value },
    problems,
  };
}

function settingOf<T>(isValid: (value: unknown) => value is T, expected: Expected, fallback: T): Setting<T> {
  return { isValid, expected, fallback };
}

function isName(value: unknown): value is string {
  return typeof value === "string" && value !== "";
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isCount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0;
}
