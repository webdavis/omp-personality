import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import personality from "../../../src/root/personality.ts";
import { OmpFake } from "../../helpers/omp-fake.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 10_000;
const OMP_PROMPT = ["# Personality\nomp's own personality.\n\n⁂ Runtime"];
const TERSE_REMINDER =
  "Under 50 words unless asked for detail, then under 250. Lead with the answer. Only changed code lines. No flattery; never act beyond what was asked.";
const scratch = mkdtempSync(join(tmpdir(), "omp-personality-"));

afterEach(() => rmSync(scratch, { recursive: true, force: true }));

test(
  "wires the shipped personality through omp's own modules",
  async () => {
    const omp = new OmpFake();
    await personality(omp as never);
    await omp.emit("session_start");

    await omp.runCommand("personality", "terse");
    const result = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { systemPrompt: string[] };

    expect(result.systemPrompt[0]).toStartWith("# Personality\nPragmatic, direct senior engineer");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "omp hands the model the reminder right after the user's message, and draws it nowhere in the transcript",
  async () => {
    const { convertToLlm, messageFace, toCustomMessage } = await ompMessages();
    const omp = new OmpFake();
    await personality(omp as never);
    await omp.emit("session_start");
    await omp.runCommand("personality", "terse");

    const { message } = (await omp.emit("before_agent_start", { systemPrompt: OMP_PROMPT })) as { message: unknown };
    const reminder = toCustomMessage(message);

    expect(convertToLlm([{ role: "user", content: "Rename the file.", timestamp: 0 }, reminder])).toMatchObject([
      { role: "user", content: "Rename the file." },
      { content: [{ type: "text", text: TERSE_REMINDER }] },
    ]);
    expect(messageFace(reminder, undefined)).toBeUndefined();
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "omp names its model by provider and id, as a personality's models match it",
  async () => {
    const { omp, use } = await aRunner();
    use("anthropic", "claude-opus-4-5");
    await omp.emit({ type: "session_start" });

    const result = await omp.emitBeforeAgentStart("Rename the file.", undefined, OMP_PROMPT);

    expect(result?.systemPrompt?.[0]).toBe("# Personality\nThe claude personality.\n\n⁂ Runtime");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "omp hands each message the model switched to since the one before",
  async () => {
    const { omp, use } = await aRunner();
    use("anthropic", "claude-opus-4-5");
    await omp.emit({ type: "session_start" });

    use("openai", "gpt-5");
    const result = await omp.emitBeforeAgentStart("Rename the file.", undefined, OMP_PROMPT);

    expect(result?.systemPrompt?.[0]).toBe("# Personality\nThe gpt personality.\n\n⁂ Runtime");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function ompMessages() {
  const { convertToLlm, normalizeCustomMessagePayload } = await import("@oh-my-pi/pi-coding-agent/session/messages");
  const transcriptFaces = new URL(
    "../modes/interactive/messages.tsx",
    import.meta.resolve("@oh-my-pi/pi-coding-agent/session/messages"),
  );
  const { messageFace } = await import(transcriptFaces.pathname);
  const toCustomMessage = (payload: unknown) => ({
    role: "custom" as const,
    ...normalizeCustomMessagePayload(payload),
    attribution: "user" as const,
    timestamp: 1,
  });
  return { convertToLlm, messageFace, toCustomMessage };
}

async function aRunner() {
  const { ExtensionRunner } = await import("@oh-my-pi/pi-coding-agent/extensibility/extensions/runner");
  const { ExtensionRuntime, loadExtensionFromFactory } =
    await import("@oh-my-pi/pi-coding-agent/extensibility/extensions/loader");
  const { EventBus } = await import("@oh-my-pi/pi-coding-agent/utils/event-bus");
  const { SessionManager } = await import("@oh-my-pi/pi-coding-agent/session/session-manager");
  const { getBundledModel } = await import("@oh-my-pi/pi-catalog");
  const project = await aProjectWithPersonalitiesForModels();
  const runtime = new ExtensionRuntime();
  const extension = await loadExtensionFromFactory(personality, project, new EventBus(), runtime);
  const omp = new ExtensionRunner([extension], runtime, project, SessionManager.inMemory(project), {} as never);
  let model = getBundledModel("anthropic", "claude-opus-4-5");
  omp.initialize({} as never, { getModel: () => model } as never);
  const use = (provider: "anthropic" | "openai", id: string) => {
    model = getBundledModel(provider, id);
  };
  return { omp, use };
}

async function aProjectWithPersonalitiesForModels(): Promise<string> {
  const project = join(scratch, "project");
  const folder = join(project, ".omp", "personalities");
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "claude.md"), "---\nmodels: [anthropic/claude-*]\n---\nThe claude personality.\n");
  await writeFile(join(folder, "gpt.md"), '---\nmodels: ["*gpt-5*"]\n---\nThe gpt personality.\n');
  return project;
}
