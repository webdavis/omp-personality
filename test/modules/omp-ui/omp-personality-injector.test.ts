import { expect, test } from "bun:test";
import { OmpContext } from "../../../src/modules/omp-context/omp-context.ts";
import { OmpPersonalityInjector } from "../../../src/modules/omp-ui/omp-personality-injector.ts";
import type { Personality } from "../../../src/modules/personality/personality.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PersonalitySelectorStub } from "../helpers/personality-selector-stub.ts";
import { ProblemReporterSpy } from "../helpers/problem-reporter-spy.ts";

const BEFORE = "You are omp's trusted coding assistant.\n\n# Engineering\n- Correctness, then maintainability.\n\n";
const AFTER = "\n\n⁂ Runtime\n# Skills & Rules\n- a skill";
const OMP_PROMPT = [
  `${BEFORE}# Personality\nEvidence-first terse engineer.\n\n# Tone\n- Fragments.${AFTER}`,
  "the next part",
];
const TERSE: Personality = { name: "terse", instructions: "Short replies." };

test("puts the selected personality's instructions in place of the personality part of omp's instructions", async () => {
  const { omp } = makeSUT(TERSE);

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toEqual({ systemPrompt: [`${BEFORE}# Personality\nShort replies.${AFTER}`, "the next part"] });
});

test("puts the selected personality's instructions in place of a personality part that ends omp's instructions", async () => {
  const { omp } = makeSUT(TERSE);

  const result = await omp.emit("before_agent_start", {
    systemPrompt: [`${BEFORE}# Personality\nEvidence-first terse engineer.\n\n# Tone\n- Fragments.`],
  });

  expect(result).toEqual({ systemPrompt: [`${BEFORE}# Personality\nShort replies.`] });
});

test("replaces only omp's own personality part, leaving a later part that also has one as it is", async () => {
  const { omp } = makeSUT(TERSE);
  const projectInstructions = "# Project\n# Personality\nThe project's own words.";

  const result = await omp.emit("before_agent_start", { systemPrompt: [OMP_PROMPT[0], projectInstructions] });

  expect(result).toEqual({ systemPrompt: [`${BEFORE}# Personality\nShort replies.${AFTER}`, projectInstructions] });
});

test("hands the model the selected personality's reminder next to the message, kept out of the transcript", async () => {
  const { omp } = makeSUT({ ...TERSE, reminder: "Keep it short." });

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toMatchObject({
    message: { customType: "omp-personality-reminder", content: "Keep it short.", display: false },
  });
});

test("leaves omp's instructions as they are when no personality is selected", async () => {
  const { omp } = makeSUT(undefined);

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toBeUndefined();
});

test("leaves a subagent's instructions to omp", async () => {
  const { omp } = makeSUT({ ...TERSE, reminder: "Keep it short." });
  omp.agentKind = "sub";

  const result = await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT });

  expect(result).toBeUndefined();
});

test("reports that the personality cannot apply, and sends no reminder, when omp's instructions have no personality part", async () => {
  const { omp, reporter } = makeSUT({ ...TERSE, reminder: "Keep it short." });

  const result = await omp.emit("before_agent_start", { systemPrompt: [`${BEFORE.trimEnd()}${AFTER}`] });

  expect(result).toBeUndefined();
  expect(reporter.problems).toEqual([{ kind: "no personality part", name: "terse" }]);
});

function makeSUT(selected: Personality | undefined) {
  const omp = new OmpFake();
  const reporter = new ProblemReporterSpy();
  const sut = new OmpPersonalityInjector(new OmpContext(), new PersonalitySelectorStub(selected), reporter);
  sut.register(omp as never);
  trackForMemoryLeaks(sut, "OmpPersonalityInjector");
  return { sut, omp, reporter };
}
