import { expect, test } from "bun:test";
import type { ModelCompleter } from "../../../../src/omp-ui/model-completer.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "calls the model through pi-ai's completeSimple",
  async () => {
    const completer: ModelCompleter = await import("@oh-my-pi/pi-ai");

    expect(completer.completeSimple).toBeFunction();
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "authenticates through the model registry's getApiKeyAndHeaders",
  async () => {
    const { ModelRegistry } = await import("@oh-my-pi/pi-coding-agent/config/model-registry");

    expect(ModelRegistry.prototype.getApiKeyAndHeaders).toBeFunction();
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
