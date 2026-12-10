import { expect, test } from "bun:test";
import { personalityWith } from "../../src/hooks/omp-hooks.ts";
import type { SessionSettings } from "../../src/session/session-settings.ts";
import { Settings } from "../../src/settings/settings.ts";
import { PersonalityCatalogStub } from "../helpers/personality-catalog-stub.ts";
import { ExternalEditorSpy } from "../helpers/external-editor-spy.ts";
import { OmpSpy } from "../helpers/omp-spy.ts";
import { aPersonality } from "../helpers/personalities.ts";
import { RoomSpy } from "../helpers/room-spy.ts";
import { SessionSettingsSpy } from "../helpers/session-settings-spy.ts";
import { SettingsStoreSpy } from "../helpers/settings-store-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";
import { UISpy } from "../helpers/ui-spy.ts";

const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];

test("puts the personality chosen with /personality in omp's prompt from the next message", async () => {
  const { omp, catalog } = makeSUT();
  await omp.emit("session_start");
  const before = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  await omp.runCommand("personality", "terse");
  const after = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(catalog.messages).toEqual(["/repo"]);
  expect(before).toBeUndefined();
  expect(after).toEqual({
    systemPrompt: ["# Engineering\n- Correctness.\n\n# Personality\nThe terse personality.\n\n⁂ Runtime\n- tools"],
  });
  expect(omp.notifications).toEqual(["omp-personality: terse applies from your next message."]);
});

test("reminds the model of the personality's reminder next to each message, out of the transcript", async () => {
  const { omp, catalog } = makeSUT();
  catalog.catalog = { personalities: [{ ...aPersonality("terse"), reminder: "Keep replies short." }], problems: [] };
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toMatchObject({
    message: { customType: "omp-personality-reminder", content: "Keep replies short.", display: false },
  });
});

test("puts the personality whose models match omp's model in omp's prompt", async () => {
  const { omp, catalog } = makeSUT();
  catalog.catalog = { personalities: [{ ...aPersonality("claude"), models: ["anthropic/claude-*"] }], problems: [] };
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  await omp.emit("session_start");

  const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

  expect(result.systemPrompt[0]).toContain("The claude personality.");
});

test("follows a switch of omp's model from the next message, on the prompt and the status line", async () => {
  const { omp, catalog } = makeSUT();
  catalog.catalog = { personalities: [{ ...aPersonality("gpt"), models: ["*gpt-5*"] }], problems: [] };
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  await omp.emit("session_start");

  omp.model = { provider: "openai", id: "gpt-5" };
  const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

  expect(result.systemPrompt[0]).toContain("The gpt personality.");
  expect(omp.status).toBe("<accent>personality: gpt</accent>");
});

test("leaves a subagent's prompt to omp", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");
  omp.agentKind = "sub";

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toBeUndefined();
});

test("warns once in a session that omp's prompt has no personality to swap", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");

  await omp.emit("before_agent_start", { systemPrompt: ["omp's prompt without a personality"] });
  await omp.emit("before_agent_start", { systemPrompt: ["omp's prompt without a personality"] });

  expect(omp.notifications.filter((notice) => notice.includes("no personality to swap"))).toHaveLength(1);
});

test.each(["session_start", "session_switch", "session_branch", "session_tree"])(
  "takes up the choice recorded in the session on %s",
  async (event) => {
    const { omp } = makeSUT();
    omp.entries = [{ type: "custom", customType: "omp-personality", data: { name: "terse" } }];

    await omp.emit(event);
    const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

    expect(result.systemPrompt[0]).toContain("The terse personality.");
  },
);

test("saves the personality chosen with --project as the project's default", async () => {
  const { omp, settings } = makeSUT();
  await omp.emit("session_start");

  await omp.runCommand("personality", "terse --project");

  expect(settings.messages).toEqual([{ resolve: "/repo" }, { saveDefault: ["project", "terse"] }]);
  expect(omp.notifications).toEqual([
    "omp-personality: terse applies from your next message, and is now this project's default.",
  ]);
});

test("warns, and leaves the session as it was, when /personality cannot save the project's default", async () => {
  const project = new SettingsStoreSpy("/repo/.omp/omp-personality.json");
  project.unreadable = new SyntaxError("JSON Parse error: Unexpected EOF");
  const { omp } = makeSUTSavingIn(new Settings(new SettingsStoreSpy("omp's plugin settings"), project));
  await omp.emit("session_start");

  await omp.runCommand("personality", "terse --project");
  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect([result, omp.entries]).toEqual([undefined, []]);
  expect(omp.notifications.at(-1)).toBe(
    "omp-personality: this project's default cannot be saved in /repo/.omp/omp-personality.json, so nothing changes: JSON Parse error: Unexpected EOF",
  );
});

test("warns about saved settings it could not use when the session starts", async () => {
  const { omp, settings } = makeSUT();
  settings.resolved = {
    ...settings.resolved,
    problems: [{ kind: "unreadable settings", from: "/repo/.omp/omp-personality.json", reason: "EACCES" }],
  };

  await omp.emit("session_start");

  expect(omp.notifications).toEqual([
    "omp-personality: /repo/.omp/omp-personality.json cannot be read, so its settings are skipped: EACCES",
  ]);
});

test("warns about the saved settings it could not use once in a session", async () => {
  const { omp, settings } = makeSUT();
  settings.resolved = {
    ...settings.resolved,
    problems: [{ kind: "unreadable settings", from: "/repo/.omp/omp-personality.json", reason: "EACCES" }],
  };
  await omp.emit("session_start");

  await omp.emit("session_tree");

  expect(omp.notifications).toEqual([
    "omp-personality: /repo/.omp/omp-personality.json cannot be read, so its settings are skipped: EACCES",
  ]);
});

test("warns about the saved settings it could not use again in the session switched to", async () => {
  const { omp, settings } = makeSUT();
  settings.resolved = {
    ...settings.resolved,
    problems: [{ kind: "unreadable settings", from: "/repo/.omp/omp-personality.json", reason: "EACCES" }],
  };
  await omp.emit("session_start");
  omp.sessionId = "second";

  await omp.emit("session_switch");

  expect(omp.notifications).toEqual([
    "omp-personality: /repo/.omp/omp-personality.json cannot be read, so its settings are skipped: EACCES",
    "omp-personality: /repo/.omp/omp-personality.json cannot be read, so its settings are skipped: EACCES",
  ]);
});

test("warns of a statusColor omp's theme does not have again in the session switched to", async () => {
  const { omp, settings } = makeSUT();
  settings.resolved = { ...settings.resolved, status: { showStatus: true, statusColor: "teal" } };
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");
  omp.sessionId = "second";

  await omp.emit("session_switch");

  expect(omp.notifications.filter((notice) => notice.includes("teal"))).toEqual([
    "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.",
    "omp-personality: statusColor teal is no colour in omp's theme, so the chip is drawn in accent.",
  ]);
});

test("shows the personality chosen with /personality on omp's status line, shortened to the room it has", async () => {
  const { omp, room } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");
  const whole = omp.status;

  room.layOut([false, false, true, true]);

  expect([whole, omp.status]).toEqual(["<accent>personality: terse</accent>", "<accent>p: terse</accent>"]);
});

test("puts the personality picked in omp's selector in omp's prompt when /personality names none", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  omp.selected = "terse";

  await omp.runCommand("personality");
  const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

  expect(result.systemPrompt[0]).toContain("The terse personality.");
});

test("shows the personality chosen in the session with /personality show", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");

  await omp.runCommand("personality", "show");

  expect(omp.notifications.at(-1)).toBe(
    "omp-personality: terse is in use, from /bundled/terse.md:\n\nThe terse personality.",
  );
});

test("shows the personality matching the model omp switched to with /personality show", async () => {
  const { omp, catalog } = makeSUT();
  catalog.catalog = { personalities: [{ ...aPersonality("gpt"), models: ["*gpt-5*"] }], problems: [] };
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  await omp.emit("session_start");
  omp.model = { provider: "openai", id: "gpt-5" };

  await omp.runCommand("personality", "show");

  expect(omp.notifications.at(-1)).toBe(
    "omp-personality: gpt is in use, from /bundled/gpt.md:\n\nThe gpt personality.",
  );
});

test("opens the personality's file in the editor with /personality edit, and uses what it says from the next message", async () => {
  const { omp, catalog, externalEditor } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");
  catalog.catalog = { personalities: [{ ...aPersonality("terse"), text: "The edited terse." }], problems: [] };

  await omp.runCommand("personality", "edit terse");
  const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

  expect(externalEditor.messages).toEqual([["nvim", "/user/terse.md"]]);
  expect(result.systemPrompt[0]).toContain("The edited terse.");
});

test("completes /personality with the personalities the session knows", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");

  const completions = omp.completionsFor("personality", "edit ");

  expect(completions).toEqual(["edit friendly ", "edit terse "]);
});

test("shows the average length of the agent's replies on omp's status line after each reply", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");

  await omp.emit("agent_end", { messages: aConversationEndingWith("Renamed notes.md to todo.md.") });

  expect(omp.status).toBe("<accent>personality: terse · 4w</accent>");
});

test("counts no subagent's reply", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");
  omp.agentKind = "sub";

  await omp.emit("agent_end", { messages: aConversationEndingWith("Renamed notes.md to todo.md.") });

  expect(omp.status).toBe("<accent>personality: terse</accent>");
});

test("counts no reply while omp means to carry on with the run", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");

  await omp.emit("agent_end", { messages: aConversationEndingWith("Renaming it."), willContinue: true });

  expect(omp.status).toBe("<accent>personality: terse</accent>");
});

test("leaves the reply length as it is when the run ends without a reply", async () => {
  const { omp } = makeSUT();
  await omp.emit("session_start");
  await omp.runCommand("personality", "terse");

  await omp.emit("agent_end", { messages: [{ role: "user", content: "Rename the file." }] });

  expect(omp.status).toBe("<accent>personality: terse</accent>");
});

function makeSUT() {
  const settings = new SessionSettingsSpy();
  return { ...makeSUTSavingIn(settings), settings };
}

function makeSUTSavingIn(settings: SessionSettings) {
  const omp = new OmpSpy();
  const catalog = new PersonalityCatalogStub();
  const room = new RoomSpy();
  const externalEditor = new ExternalEditorSpy();
  personalityWith(omp as never, { catalog, settings, statusLineRoom: room, externalEditor, noScreen: new UISpy() });
  trackForMemoryLeaks(omp, "OmpSpy");
  return { omp, catalog, room, externalEditor };
}

function aConversationEndingWith(reply: string) {
  return [
    { role: "user", content: "Rename the file." },
    { role: "assistant", content: [{ type: "text", text: reply }] },
  ];
}
