import { expect, test } from "bun:test";
import { argumentCompletionsOf } from "../../src/command/argument-completions.ts";
import { aPersonality } from "../helpers/personalities.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "completes /personality in omp's prompt, replacing everything typed after the command",
  async () => {
    const { CombinedAutocompleteProvider } = await import("@oh-my-pi/pi-coding-agent/autocomplete/autocomplete");
    const sut = new CombinedAutocompleteProvider([
      {
        name: "personality",
        getArgumentCompletions: (prefix) => argumentCompletionsOf(prefix, [aPersonality("terse")]),
      },
    ]);
    const line = "/personality terse --s";

    const suggestions = (await sut.getSuggestions([line], 0, line.length))!;
    const completed = sut.applyCompletion([line], 0, line.length, suggestions.items[0]!, suggestions.prefix);

    expect(completed.lines).toEqual(["/personality terse --save "]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
