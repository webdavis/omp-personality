import { expect, test } from "bun:test";
import personality from "../../src/personality.ts";
import { OmpSpy } from "../helpers/omp-spy.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 10_000;
const OMP_PROMPT = ["# Personality\nomp's own personality.\n\n⁂ Runtime"];
const TERSE_REMINDER = "Keep replies short, 1-3 sentences or at most 3 bullets, unless the owner asks for detail.";

test(
  "omp hands the model the reminder right after the user's message, and draws it nowhere in the transcript",
  async () => {
    const { convertToLlm, messageFace, toCustomMessage } = await makeSUT();
    const omp = new OmpSpy();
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

async function makeSUT() {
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
