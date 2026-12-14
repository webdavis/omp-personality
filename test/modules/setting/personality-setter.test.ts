import { expect, test } from "bun:test";
import type { Personality } from "../../../src/modules/personality/personality.ts";
import { PersonalitySetter } from "../../../src/modules/setting/personality-setter.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { PersonalityStoreStub } from "../helpers/personality-store-stub.ts";
import { SettablePersonalityScopeSpy } from "../helpers/settable-personality-scope-spy.ts";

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

function makeSUT() {
  const session = new SettablePersonalityScopeSpy();
  const sut = new PersonalitySetter(new PersonalityStoreStub([TERSE]), session);
  trackForMemoryLeaks(sut, "PersonalitySetter");
  return { sut, session };
}
