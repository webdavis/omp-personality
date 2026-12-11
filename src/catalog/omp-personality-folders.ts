import { resolve } from "node:path";
import type { CONFIG_DIR_NAME, getAgentDir } from "@oh-my-pi/pi-utils";
import type { PersonalityFolder } from "./personality-files.ts";

export interface OmpPaths {
  readonly CONFIG_DIR_NAME: typeof CONFIG_DIR_NAME;
  readonly getAgentDir: typeof getAgentDir;
}

export function personalityFoldersWith(
  ompPaths: OmpPaths,
  bundledFolder: string,
): (cwd: string) => PersonalityFolder[] {
  return (cwd) => [
    { path: resolve(cwd, ompPaths.CONFIG_DIR_NAME, "personalities"), source: "project" },
    { path: resolve(ompPaths.getAgentDir(), "personalities"), source: "user" },
    { path: bundledFolder, source: "bundled" },
  ];
}
