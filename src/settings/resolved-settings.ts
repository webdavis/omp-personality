export const SETTING_NAMES = [
  "default",
  "showStatus",
  "statusColor",
  "reminders",
  "showReplyLength",
  "replyLengthOver",
] as const;

type SettingName = (typeof SETTING_NAMES)[number];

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
  notices: string[];
}

interface Scoped<T> {
  user?: T;
  project?: T;
}

export function resolvedSettingsOf(user: StoredSettings, project: StoredSettings): ResolvedSettings {
  const notices: string[] = [];
  const scoped = <T>(name: SettingName, isValid: (value: unknown) => value is T, mustBe: string): Scoped<T> => {
    const valueIn = ({ stored, from }: StoredSettings): T | undefined => {
      const value = stored[name];
      if (value === undefined || isValid(value)) return value;
      notices.push(`omp-personality: ${name} in ${from} must be ${mustBe}, so it is skipped.`);
    };
    return { user: valueIn(user), project: valueIn(project) };
  };
  const names = scoped("default", isName, "a personality's name");
  const showStatus = scoped("showStatus", isBoolean, "true or false");
  const statusColor = scoped("statusColor", isName, "the name of a colour in omp's theme");
  const reminders = scoped("reminders", isBoolean, "true or false");
  const showReplyLength = scoped("showReplyLength", isBoolean, "true or false");
  const replyLengthOver = scoped("replyLengthOver", isCount, "a whole number above 0");
  const defaults: Defaults = {};
  if (names.user !== undefined) defaults.user = names.user;
  if (names.project !== undefined) defaults.project = names.project;
  return {
    defaults,
    status: {
      showStatus: showStatus.project ?? showStatus.user ?? true,
      statusColor: statusColor.project ?? statusColor.user ?? "accent",
    },
    reminders: reminders.project ?? reminders.user ?? true,
    replyLength: {
      show: showReplyLength.project ?? showReplyLength.user ?? true,
      over: replyLengthOver.project ?? replyLengthOver.user ?? 5,
    },
    notices,
  };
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
