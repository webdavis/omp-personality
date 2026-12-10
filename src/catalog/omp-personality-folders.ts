import type { getConfigDirs } from "@oh-my-pi/pi-coding-agent/config";
import type { PersonalityFolder } from "./personality-files.ts";

export function personalityFoldersWith(
  configDirs: typeof getConfigDirs,
  bundledFolder: string,
): (cwd: string) => PersonalityFolder[] {
  return (cwd) => {
    const [project] = configDirs("personalities", { user: false, cwd });
    const [user] = configDirs("personalities", { project: false, cwd });
    return [
      { path: project!.path, source: "project" },
      { path: user!.path, source: "user" },
      { path: bundledFolder, source: "bundled" },
    ];
  };
}
