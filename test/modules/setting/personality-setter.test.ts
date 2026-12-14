import { expect, test } from "bun:test";
import type { Personality } from "../../../src/modules/personality/personality.ts";
import { PersonalitySetter } from "../../../src/modules/setting/personality-setter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalitySelectorStub } from "../helpers/personality-selector-stub.ts";
import { PersonalityStoreStub } from "../helpers/personality-store-stub.ts";
import { ScopeWritesSpy } from "../helpers/scope-writes-spy.ts";

const TERSE: Personality = { name: "terse", instructions: "Short replies." };

test("sets a personality the store has for the session", async () => {
  const { sut, session } = makeSUT();

  const chosen = await sut.choose("terse");

  expect([chosen, session.names]).toEqual([true, ["terse"]]);
});

test("sets nothing for a name the store does not have", async () => {
  const { sut, session } = makeSUT();

  const chosen = await sut.choose("gone");

  expect([chosen, session.names]).toEqual([false, []]);
});

test("saves a personality the store has for the project", async () => {
  const { sut, session, project } = makeSUT();

  const chosen = await sut.choose("terse", "project");

  expect([chosen, project.names, session.names]).toEqual([true, ["terse"], []]);
});

test("saves a personality the store has for the user", async () => {
  const { sut, session, user } = makeSUT();

  const chosen = await sut.choose("terse", "user");

  expect([chosen, user.names, session.names]).toEqual([true, ["terse"], []]);
});

test("tells that nothing was chosen when saving the choice fails", async () => {
  const project = new ScopeWritesSpy("changed", undefined, false);
  const sut = new PersonalitySetter(
    new PersonalityStoreStub([TERSE]),
    new PersonalitySelectorStub(TERSE),
    new ScopeWritesSpy(),
    project,
    new ScopeWritesSpy(),
  );

  const chosen = await sut.choose("terse", "project");

  expect(chosen).toBe(false);
});

test("turns the session off, keeping the personality in use", async () => {
  const { sut, session } = makeSUT();

  const changed = await sut.off();

  expect([changed, session.pauses]).toEqual(["changed", ["terse"]]);
});

test("clears the project's saved personality, telling what changed", async () => {
  const session = new ScopeWritesSpy();
  const sut = new PersonalitySetter(
    new PersonalityStoreStub([TERSE]),
    new PersonalitySelectorStub(TERSE),
    session,
    new ScopeWritesSpy("unchanged"),
    new ScopeWritesSpy(),
  );

  const changed = await sut.off("project");

  expect([changed, session.pauses]).toEqual(["unchanged", []]);
});

test("clears the user's saved personality, telling what changed", async () => {
  const session = new ScopeWritesSpy();
  const sut = new PersonalitySetter(
    new PersonalityStoreStub([TERSE]),
    new PersonalitySelectorStub(TERSE),
    session,
    new ScopeWritesSpy(),
    new ScopeWritesSpy("failed"),
  );

  const changed = await sut.off("user");

  expect([changed, session.pauses]).toEqual(["failed", []]);
});

test("turns the session back on, giving the personality in use before off", async () => {
  const sut = new PersonalitySetter(
    new PersonalityStoreStub([TERSE]),
    new PersonalitySelectorStub(undefined),
    new ScopeWritesSpy("changed", "terse"),
    new ScopeWritesSpy(),
    new ScopeWritesSpy(),
  );

  const resumed = await sut.on();

  expect(resumed).toBe("terse");
});

test("keeps the session off, turning nothing on, when the store cannot give the personality in use before off", async () => {
  const session = new ScopeWritesSpy("changed", "gone");
  const sut = new PersonalitySetter(
    new PersonalityStoreStub([TERSE]),
    new PersonalitySelectorStub(undefined),
    session,
    new ScopeWritesSpy(),
    new ScopeWritesSpy(),
  );

  const resumed = await sut.on();

  expect([resumed, session.resumes]).toEqual([false, 0]);
});

function makeSUT() {
  const session = new ScopeWritesSpy();
  const project = new ScopeWritesSpy();
  const user = new ScopeWritesSpy();
  const sut = new PersonalitySetter(
    new PersonalityStoreStub([TERSE]),
    new PersonalitySelectorStub(TERSE),
    session,
    project,
    user,
  );
  trackForMemoryLeaks(sut, "PersonalitySetter");
  return { sut, session, project, user };
}
