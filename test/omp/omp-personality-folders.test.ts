import { expect, test } from "bun:test";
import { join } from "node:path";
import { personalityFoldersWith } from "../../src/catalog/omp-personality-folders.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;

test(
  "looks for personalities in the project's .omp folder, then in omp's agent folder, then in the bundled folder",
  async () => {
    const { getConfigDirs } = await import("@oh-my-pi/pi-coding-agent/config");
    const { getAgentDir } = await import("@oh-my-pi/pi-utils");
    const sut = personalityFoldersWith(getConfigDirs, "/package/personalities");

    const folders = sut("/repo");

    expect(folders).toEqual([
      { path: "/repo/.omp/personalities", source: "project" },
      { path: join(getAgentDir(), "personalities"), source: "user" },
      { path: "/package/personalities", source: "bundled" },
    ]);
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);
