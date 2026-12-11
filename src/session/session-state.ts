import type { Personality } from "../catalog/personality.ts";
import { Choice, type SessionEntry } from "../choice/choice.ts";
import { withReply } from "../reply-length/reply-lengths.ts";
import {
  type Defaults,
  type ReplyLengthSettings,
  type ResolvedSettings,
  resolvedSettingsOf,
  type StatusSettings,
} from "../settings/resolved-settings.ts";

export interface SessionState {
  readonly cwd: string;
  readonly personalities: readonly Personality[];
  readonly choice: Choice;
  readonly defaults: Defaults;
  readonly model: string | undefined;
  readonly reminders: boolean;
  readonly status: StatusSettings;
  readonly replyLength: ReplyLengthSettings;
  readonly replyLengths: readonly number[];
  readonly active: Personality | undefined;
  readonly reminder: string | undefined;
}

type Inputs = Omit<SessionState, "active" | "reminder">;

export interface SessionStart {
  cwd: string;
  personalities: readonly Personality[];
  settings: ResolvedSettings;
  entries: readonly SessionEntry[];
  model: string | undefined;
}

export function startedState({ cwd, personalities, settings, entries, model }: SessionStart): SessionState {
  return stateOf({
    cwd,
    personalities,
    choice: Choice.restoredFrom(entries),
    defaults: settings.defaults,
    model,
    reminders: settings.reminders,
    status: settings.status,
    replyLength: settings.replyLength,
    replyLengths: [],
  });
}

const NOTHING_STORED = { stored: {}, from: "" };

export const UNSTARTED = startedState({
  cwd: "",
  personalities: [],
  settings: resolvedSettingsOf(NOTHING_STORED, NOTHING_STORED),
  entries: [],
  model: undefined,
});

export function changed(state: SessionState, change: Partial<Inputs>): SessionState {
  return stateOf({ ...state, ...change });
}

export function replied(state: SessionState, words: number): SessionState {
  return changed(state, { replyLengths: withReply(state.replyLengths, words, state.replyLength.over) });
}

function stateOf(inputs: Inputs): SessionState {
  const active = inputs.choice.activeIn(inputs);
  return { ...inputs, active, reminder: inputs.reminders ? active?.reminder : undefined };
}
