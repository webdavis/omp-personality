import { expect, test } from "bun:test";
import { join } from "node:path";
import { wirePersonality } from "../../../../src/root/wire-personality.ts";
import { ExternalEditorStub } from "../../../modules/helpers/external-editor-stub.ts";
import { FrontmatterParserStub } from "../../../modules/helpers/frontmatter-parser-stub.ts";
import { MemoryFiles } from "../../../modules/helpers/memory-files.ts";
import { ModelCompleterSpy } from "../../../modules/helpers/model-completer-spy.ts";
import { OmpFake } from "../../../modules/helpers/omp-fake.ts";
import { PersonalityFoldersStub } from "../../../modules/helpers/personality-folders-stub.ts";
import { PluginSettingsLoaderStub } from "../../../modules/helpers/plugin-settings-loader-stub.ts";
import { StatusLinePaintersFake } from "../../../modules/helpers/status-line-painters-fake.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "completes /personality in omp's prompt, replacing everything typed after the command",
  async () => {
    const { CombinedAutocompleteProvider } = await import("@oh-my-pi/pi-coding-agent/autocomplete/autocomplete");
    const omp = aWiredOmp();
    const sut = new CombinedAutocompleteProvider([
      { name: "personality", getArgumentCompletions: (prefix) => omp.completionsFor("personality", prefix) as never },
    ]);
    const line = "/personality terse --p";

    const suggestions = (await sut.getSuggestions([line], 0, line.length))!;
    const completed = sut.applyCompletion([line], 0, line.length, suggestions.items[0]!, suggestions.prefix);

    expect(completed.lines).toEqual(["/personality terse --project "]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

function aWiredOmp(): OmpFake {
  const files = new MemoryFiles();
  files.texts.set(join("/package", "terse.md"), "Short replies.\n");
  const omp = new OmpFake();
  wirePersonality(omp as never, {
    folders: new PersonalityFoldersStub("/home/personalities"),
    parser: new FrontmatterParserStub(),
    shippedFolder: "/package",
    reads: files,
    writes: files,
    painters: new StatusLinePaintersFake(),
    pluginSettings: new PluginSettingsLoaderStub(),
    externalEditor: new ExternalEditorStub(),
    ai: new ModelCompleterSpy(),
    evalPrompts: "/package/evals/prompts.json",
  });
  return omp;
}
