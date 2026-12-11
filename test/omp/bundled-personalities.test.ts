import { expect, test } from "bun:test";
import { dirname, join } from "node:path";
import { NodePersonalityFiles } from "../../src/catalog/node-personality-files.ts";
import { ompFrontmatterWith } from "../../src/catalog/omp-frontmatter.ts";
import { PersonalityCatalog } from "../../src/catalog/personality-catalog.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;
const BUNDLED = join(import.meta.dir, "..", "..", "personalities");

test(
  "bundles omp's default, friendly and pragmatic presets word for word, and a terse personality",
  async () => {
    const catalog = await loadTheBundledPersonalities();
    const presets = join(
      dirname(Bun.resolveSync("@oh-my-pi/pi-coding-agent", import.meta.dir)),
      "prompts/system/personalities",
    );
    const presetText = async (name: string) => (await Bun.file(join(presets, `${name}.md`)).text()).trim();

    const texts = Object.fromEntries(catalog.personalities.map(({ name, text }) => [name, text]));

    expect(catalog.problems).toEqual([]);
    expect(Object.keys(texts)).toEqual(["default", "friendly", "pragmatic", "terse"]);
    expect([texts.default, texts.friendly, texts.pragmatic]).toEqual([
      await presetText("default"),
      await presetText("friendly"),
      await presetText("pragmatic"),
    ]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "describes omp's presets in omp's own words",
  async () => {
    const catalog = await loadTheBundledPersonalities();
    const { cfgPersonality } = await import("@oh-my-pi/pi-coding-agent/session/settings");
    const options = cfgPersonality.ui!.options as readonly { value: string; description?: string }[];
    const ompDescriptions = Object.fromEntries(options.map((option) => [option.value, option.description]));

    const descriptions = Object.fromEntries(catalog.personalities.map(({ name, description }) => [name, description]));

    expect([descriptions.default, descriptions.friendly, descriptions.pragmatic]).toEqual([
      ompDescriptions.default,
      ompDescriptions.friendly,
      ompDescriptions.pragmatic,
    ]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function loadTheBundledPersonalities() {
  const { parseFrontmatter } = await import("@oh-my-pi/pi-utils");
  const catalog = new PersonalityCatalog(new NodePersonalityFiles(), ompFrontmatterWith(parseFrontmatter), () => [
    { path: BUNDLED, source: "bundled" },
  ]);
  return catalog.load("/repo");
}
