import { expect, test } from "bun:test";
import { PersonalitySession } from "../../../src/session/personality-session.ts";
import { CatalogLoaderStub } from "../../helpers/catalog-loader-stub.ts";
import { ChoiceLogSpy } from "../../helpers/choice-log-spy.ts";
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

test("still turns the last active personality back on after being turned off twice", async () => {
  const { sut } = makeSUT();
  await sut.start("/repo");
  sut.choose("terse");
  sut.off();
  sut.off();

  const restored = sut.on();

  expect(restored).toBe("terse");
});

test("names no personality to turn back on when none was active", async () => {
  const { sut } = makeSUT();
  await sut.start("/repo");

  const restored = sut.on();

  expect([restored, sut.systemPromptFor(OMP_PROMPT)]).toEqual([undefined, undefined]);
});

test("names the personalities in the catalog of the session's project", async () => {
  const { sut } = makeSUT();
  await sut.start("/repo");

  expect(sut.names()).toEqual(["friendly", "terse"]);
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

function makeSUT() {
  const catalog = new CatalogLoaderStub();
  const log = new ChoiceLogSpy();
  const sut = new PersonalitySession(catalog, log);
  trackForMemoryLeaks(sut, "PersonalitySession");
  trackForMemoryLeaks(catalog, "CatalogLoaderStub");
  trackForMemoryLeaks(log, "ChoiceLogSpy");
  return { sut, catalog, log };
}
