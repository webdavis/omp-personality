import { expect, test } from "bun:test";
import { join } from "node:path";
import { OmpPersonalityFolders } from "../../../../src/modules/omp-files/omp-personality-folders.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "finds the project's personalities in its .omp folder",
  async () => {
    const { sut } = await makeSUT();

    const folder = sut.project("/repo");

    expect(folder).toBe("/repo/.omp/personalities");
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

test(
  "finds the user's personalities in omp's agent folder",
  async () => {
    const { sut, ompPaths } = await makeSUT();

    const folder = sut.user();

    expect(folder).toBe(join(ompPaths.getAgentDir(), "personalities"));
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

async function makeSUT() {
  const ompPaths = await import("@oh-my-pi/pi-utils");
  return { sut: new OmpPersonalityFolders(ompPaths), ompPaths };
}
