import { expect, test } from "bun:test";
import { PersonalitySession } from "../../../src/session/personality-session.ts";
import { ActiveStatusSpy } from "../../helpers/active-status-spy.ts";
import { CatalogLoaderStub } from "../../helpers/catalog-loader-stub.ts";
import { ChoiceLogSpy } from "../../helpers/choice-log-spy.ts";
import { NoticesSpy } from "../../helpers/notices-spy.ts";
import { aPersonality } from "../../helpers/personalities.ts";
import { SessionSettingsSpy } from "../../helpers/session-settings-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const OMP_PROMPT = ["# Engineering\n- Correctness.\n\n# Personality\nomp's own personality.\n\n⁂ Runtime\n- tools"];

test("puts the chosen personality's text in omp's prompt, from the catalog of the session's project", async () => {
  const { sut, catalog } = makeSUT();
  await sut.start("/repo");

  sut.choose("terse");

  expect(catalog.messages).toEqual(["/repo"]);
  expect(sut.systemPromptFor(OMP_PROMPT)).toEqual([
    "# Engineering\n- Correctness.\n\n# Personality\nThe terse personality.\n\n⁂ Runtime\n- tools",
  ]);
});

test("leaves omp's prompt to omp, and says how to fix it, when the prompt has no personality to swap", async () => {
  const { sut, notices } = makeSUT();
  await sut.start("/repo");
  sut.choose("terse");

  const prompt = sut.systemPromptFor(["# Engineering\n- Correctness.\n\n⁂ Runtime\n- tools"]);

  expect(prompt).toBeUndefined();
  expect(notices.messages).toEqual([
    {
      warn: "omp-personality: omp's prompt has no personality to swap, so terse cannot apply and omp's prompt stays as it is. omp's personality setting is probably none. Set it to default with: omp config set personality default",
    },
  ]);
});

test("leaves omp's prompt to omp once the session turns personalities off", async () => {
  const { sut } = makeSUT();
  await sut.start("/repo");
  sut.choose("terse");

  sut.off();

  expect(sut.systemPromptFor(OMP_PROMPT)).toBeUndefined();
});

test("turns the last active personality back on, and names it", async () => {
  const { sut } = makeSUT();
  await sut.start("/repo");
  sut.choose("terse");
  sut.off();

  const restored = sut.on();

  expect(restored).toBe("terse");
  expect(sut.systemPromptFor(OMP_PROMPT)?.[0]).toContain("The terse personality.");
});

test("names no personality to turn back on when none was active", async () => {
  const { sut } = makeSUT();
  await sut.start("/repo");

  const restored = sut.on();

  expect([restored, sut.systemPromptFor(OMP_PROMPT)]).toEqual([undefined, undefined]);
});

test("knows the personalities in the catalog of the session's project", async () => {
  const { sut, catalog } = makeSUT();
  await sut.start("/repo");

  expect(sut.all()).toEqual(catalog.catalog.personalities);
});

test("finds the file to edit a personality in, for the session's project", async () => {
  const { sut, catalog } = makeSUT();
  await sut.start("/repo");

  const path = await sut.editablePathOf("terse");

  expect(path).toBe("/user/terse.md");
  expect(catalog.messages).toEqual(["/repo", { editablePathOf: ["/repo", "terse"] }]);
});

test("reloads the catalog of the session's project, so an edited personality applies from then on", async () => {
  const { sut, catalog } = makeSUT();
  await sut.start("/repo");
  sut.choose("terse");
  catalog.catalog = { personalities: [{ ...aPersonality("terse"), text: "The edited terse." }], problems: [] };

  await sut.reload();

  expect(catalog.messages).toEqual(["/repo", "/repo"]);
  expect(sut.systemPromptFor(OMP_PROMPT)?.[0]).toContain("The edited terse.");
});

test("records each choice it makes in the session", async () => {
  const { sut, log } = makeSUT();
  await sut.start("/repo");

  sut.choose("terse");
  sut.off();
  sut.on();

  expect(log.messages).toEqual([{ name: "terse" }, { off: true, previous: "terse" }, { name: "terse" }]);
});

test("starts from the latest choice recorded in the session", async () => {
  const { sut } = makeSUT();

  await sut.start("/repo", [{ type: "custom", customType: "omp-personality", data: { name: "terse" } }]);

  expect(sut.systemPromptFor(OMP_PROMPT)?.[0]).toContain("The terse personality.");
});

test("starts from the personality whose models match the model the session starts on", async () => {
  const { sut, catalog } = makeSUT();
  catalog.catalog = { personalities: [{ ...aPersonality("claude"), models: ["anthropic/claude-*"] }], problems: [] };

  await sut.start("/repo", [], "anthropic/claude-opus-4-5");

  expect(sut.systemPromptFor(OMP_PROMPT)?.[0]).toContain("The claude personality.");
});

test("warns about the personality files the catalog skipped when the session starts", async () => {
  const { sut, catalog, notices } = makeSUT();
  const problem = "omp-personality: /user/terse.md is malformed, so it is skipped: models must be a list of model ids";
  catalog.catalog = { personalities: [aPersonality("friendly")], problems: [problem] };

  await sut.start("/repo");

  expect(notices.messages).toEqual([{ warn: problem }]);
});

test("warns about a saved default that names no personality, and uses none for it", async () => {
  const { sut, settings, notices } = makeSUT();
  settings.resolved = { ...settings.resolved, defaults: { user: "pirate" } };

  await sut.start("/repo");

  expect(notices.messages).toEqual([
    { warn: 'omp-personality: there is no personality named "pirate", so your default is skipped.' },
  ]);
  expect(sut.systemPromptFor(OMP_PROMPT)).toBeUndefined();
});

test("warns about the saved settings it could not use when the session starts", async () => {
  const { sut, settings, notices } = makeSUT();
  const notice = "omp-personality: default in omp's plugin settings must be a personality's name, so it is skipped.";
  settings.resolved = { ...settings.resolved, notices: [notice] };

  await sut.start("/repo");

  expect(notices.messages).toEqual([{ warn: notice }]);
});

test("saves a default personality for the scope, and uses it from then on", async () => {
  const { sut, settings } = makeSUT();
  await sut.start("/repo");

  await sut.saveDefault("project", "terse");

  expect(settings.messages).toEqual([{ resolve: "/repo" }, { saveDefault: ["/repo", "project", "terse"] }]);
  expect(sut.systemPromptFor(OMP_PROMPT)?.[0]).toContain("The terse personality.");
});

test("starts the status line with the saved settings and the active personality", async () => {
  const { sut, settings, status } = makeSUT();
  settings.resolved = { ...settings.resolved, defaults: { user: "friendly" } };

  await sut.start("/repo");

  expect(status.messages).toEqual([{ started: [settings.resolved, "friendly"] }]);
});

test("tells the status line the active personality after each change", async () => {
  const { sut, status } = makeSUT();
  await sut.start("/repo");

  sut.choose("terse");
  sut.off();
  await sut.saveDefault("user", "friendly");
  sut.on();

  expect(status.messages.slice(1)).toEqual([
    { personalityChanged: "terse" },
    { personalityChanged: undefined },
    { personalityChanged: undefined },
    { personalityChanged: "terse" },
  ]);
});

test("tells the status line the personality a change of model resolves to", async () => {
  const { sut, catalog, status } = makeSUT();
  catalog.catalog = { personalities: [{ ...aPersonality("gpt"), models: ["*gpt-5*"] }], problems: [] };
  await sut.start("/repo", [], "anthropic/claude-opus-4-5");

  sut.useModel("openai/gpt-5");

  expect(status.messages.slice(1)).toEqual([{ personalityChanged: "gpt" }]);
});

test("tells the status line the word count of each reply", async () => {
  const { sut, status } = makeSUT();
  await sut.start("/repo");

  sut.replied("Renamed the file.");
  sut.replied("Done.");

  expect(status.messages.slice(1)).toEqual([{ replyCounted: 3 }, { replyCounted: 1 }]);
});

test("tells the status line the personality a reloaded catalog resolves to", async () => {
  const { sut, catalog, status } = makeSUT();
  await sut.start("/repo");
  sut.choose("terse");
  catalog.catalog = { personalities: [aPersonality("friendly")], problems: [] };

  await sut.reload();

  expect(status.messages.at(-1)).toEqual({ personalityChanged: undefined });
});

function makeSUT() {
  const catalog = new CatalogLoaderStub();
  const log = new ChoiceLogSpy();
  const settings = new SessionSettingsSpy();
  const notices = new NoticesSpy();
  const status = new ActiveStatusSpy();
  const sut = new PersonalitySession(catalog, log, settings, notices, status);
  trackForMemoryLeaks(sut, "PersonalitySession");
  trackForMemoryLeaks(catalog, "CatalogLoaderStub");
  trackForMemoryLeaks(log, "ChoiceLogSpy");
  trackForMemoryLeaks(settings, "SessionSettingsSpy");
  trackForMemoryLeaks(notices, "NoticesSpy");
  trackForMemoryLeaks(status, "ActiveStatusSpy");
  return { sut, catalog, log, settings, notices, status };
}
