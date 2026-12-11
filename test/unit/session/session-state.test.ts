import { expect, test } from "bun:test";
import type { Personality } from "../../../src/catalog/personality.ts";
import type { ResolvedSettings } from "../../../src/settings/resolved-settings.ts";
import { changed, startedState } from "../../../src/session/session-state.ts";
import { aPersonality } from "../../helpers/personalities.ts";

test("is the default personality saved for the session's project when the session starts", () => {
  const state = startedWith({ settings: { defaults: { user: "friendly" } } });

  expect(state.active).toEqual(aPersonality("friendly"));
});

test("follows a change of model to the personality whose models match the new one", () => {
  const claude = { ...aPersonality("claude"), models: ["anthropic/claude-*"] };
  const gpt = { ...aPersonality("gpt"), models: ["*gpt-5*"] };
  const state = startedWith({ personalities: [claude, gpt], model: "anthropic/claude-opus-4-5" });

  const switched = changed(state, { model: "openai/gpt-5" });

  expect(switched.active).toEqual(gpt);
});

test("reminds of the active personality's reminder", () => {
  const terse = { ...aPersonality("terse"), reminder: "Keep replies short." };
  const state = startedWith({ personalities: [terse] });

  const chosen = changed(state, { choice: state.choice.choose("terse") });

  expect(chosen.reminder).toBe("Keep replies short.");
});

test("reminds of nothing while the saved settings turn reminders off", () => {
  const terse = { ...aPersonality("terse"), reminder: "Keep replies short." };
  const state = startedWith({ personalities: [terse], settings: { reminders: false } });

  const chosen = changed(state, { choice: state.choice.choose("terse") });

  expect(chosen.reminder).toBeUndefined();
});

function startedWith({
  personalities = [aPersonality("friendly"), aPersonality("terse")],
  settings = {},
  model,
}: {
  personalities?: readonly Personality[];
  settings?: Partial<ResolvedSettings>;
  model?: string;
}) {
  return startedState({
    cwd: "/repo",
    personalities,
    settings: {
      defaults: {},
      status: { showStatus: true, statusColor: "accent" },
      reminders: true,
      replyLength: { show: true, over: 5 },
      problems: [],
      ...settings,
    },
    entries: [],
    model,
  });
}
