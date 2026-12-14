import { beforeEach, expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../src/root/wire-personality.ts";
import { ExternalEditorStub } from "../helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../helpers/memory-files.ts";
import { ModelCompleterSpy } from "../helpers/model-completer-spy.ts";
import { OmpFake } from "../helpers/omp-fake.ts";
import { PersonalityFoldersStub } from "../helpers/personality-folders-stub.ts";
import { PluginSettingsLoaderStub } from "../helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../helpers/status-line-painters-fake.ts";

const shipped = "/package/personalities";
const prompts = "/package/evals/prompts.json";
let files = new MemoryFiles();
let completer = new ModelCompleterSpy();

beforeEach(() => {
  files = new MemoryFiles();
  completer = new ModelCompleterSpy();
  files.texts.set(join(shipped, "terse.md"), "Short replies.\n");
  files.texts.set(prompts, '["What is a closure?", "How do I rename a branch?"]');
});

test("/personality eval terse --limit 1 tells the calls, reviews terse, asks and scores one test prompt, then shows the report", async () => {
  const omp = aSession();
  omp.model = { provider: "anthropic", id: "claude-opus-4-5" };
  completer.replies.push("- No findings.", "A function with its scope.", "4 - Short.");

  await omp.runCommand("personality", "eval terse --limit 1");

  expect(completer.calls).toHaveLength(3);
  expect(omp.notifications).toEqual([
    {
      text: "omp-personality: evaluating terse with 3 calls to anthropic/claude-opus-4-5, one at a time. Press Esc to stop.",
      type: "info",
    },
  ]);
  expect(omp.sent).toEqual([
    {
      customType: "omp-personality",
      content: [
        "# Eval: terse",
        "Model: `anthropic/claude-opus-4-5`.",
        "## Review",
        "Reminder: missing. Instructions: 2 words.",
        "- No findings.",
        "## Replies",
        "| Prompt | Words | Score | Reason |\n| --- | --- | --- | --- |\n| What is a closure? | 5 | 4 | Short. |",
        "Average: 5 words, score 4 of 5.",
      ].join("\n\n"),
      display: true,
      excludeFromContext: true,
    },
  ]);
});

test("/personality eval terse warns, and calls no model, while omp has no model in use", async () => {
  const omp = aSession();

  await omp.runCommand("personality", "eval terse");

  expect(completer.calls).toEqual([]);
  expect(omp.notifications).toEqual([
    { text: "omp-personality: omp has no model in use, so the eval cannot run.", type: "warning" },
  ]);
});

function aSession(): OmpFake {
  const omp = new OmpFake();
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub("/home/personalities"),
    parser: new FrontmatterParserStub(),
    shippedFolder: shipped,
    reads: files,
    writes: files,
    painters: new StatusLinePaintersFake(),
    pluginSettings: new PluginSettingsLoaderStub(),
    externalEditor: new ExternalEditorStub(),
    ai: completer,
    evalPrompts: prompts,
  });
  return omp;
}
