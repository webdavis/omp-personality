import { expect, test } from "bun:test";
import { Settings } from "../../../src/settings/settings.ts";
import { SettingsStoreSpy } from "../../helpers/settings-store-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("resolves the user's and the project's settings for the project", async () => {
  const { sut, user, project } = makeSUT();
  user.stored = { default: "friendly" };
  project.stored = { default: "terse" };

  const settings = await sut.resolve("/repo");

  expect(settings).toEqual({
    defaults: { user: "friendly", project: "terse" },
    status: { showStatus: true, statusColor: "accent" },
    reminders: true,
    replyLength: { show: true, over: 5 },
    problems: [],
  });
  expect([user.messages, project.messages]).toEqual([[{ read: "/repo" }], [{ read: "/repo" }]]);
});

test("skips settings it cannot read, naming where they are", async () => {
  const { sut, user, project } = makeSUT();
  user.stored = { default: "friendly" };
  project.unreadable = new SyntaxError("JSON Parse error: Unexpected EOF");

  const settings = await sut.resolve("/repo");

  expect(settings).toEqual({
    defaults: { user: "friendly" },
    status: { showStatus: true, statusColor: "accent" },
    reminders: true,
    replyLength: { show: true, over: 5 },
    problems: [
      {
        kind: "unreadable settings",
        from: "/repo/.omp/omp-personality.json",
        reason: "JSON Parse error: Unexpected EOF",
      },
    ],
  });
});

test("saves a default personality where the scope keeps it, for the project it resolved", async () => {
  const { sut, user, project } = makeSUT();
  await sut.resolve("/repo");

  await sut.saveDefault("user", "friendly");
  await sut.saveDefault("project", undefined);

  expect([user.messages, project.messages]).toEqual([
    [{ read: "/repo" }, { write: ["/repo", "default", "friendly"] }],
    [{ read: "/repo" }, { write: ["/repo", "default", undefined] }],
  ]);
});

test("keeps the defaults it resolved and saved, for the session to read", async () => {
  const { sut, user, project } = makeSUT();
  user.stored = { default: "friendly" };
  project.stored = { default: "terse" };
  await sut.resolve("/repo");

  await sut.saveDefault("project", "pragmatic");

  expect(sut.defaults).toEqual({ user: "friendly", project: "pragmatic" });
});

test("keeps the default it had, and names where it could not save, when a save fails", async () => {
  const { sut, project } = makeSUT();
  project.stored = { default: "terse" };
  await sut.resolve("/repo");
  project.unreadable = new SyntaxError("JSON Parse error: Unexpected EOF");

  const problem = await sut.saveDefault("project", "pragmatic");

  expect([problem, sut.defaults]).toEqual([
    {
      kind: "unsaved default",
      scope: "project",
      from: "/repo/.omp/omp-personality.json",
      reason: "JSON Parse error: Unexpected EOF",
    },
    { project: "terse" },
  ]);
});

function makeSUT() {
  const user = new SettingsStoreSpy("omp's plugin settings");
  const project = new SettingsStoreSpy("/repo/.omp/omp-personality.json");
  const sut = new Settings(user, project);
  trackForMemoryLeaks(sut, "Settings");
  trackForMemoryLeaks(user, "SettingsStoreSpy");
  trackForMemoryLeaks(project, "SettingsStoreSpy");
  return { sut, user, project };
}
