import { resolve } from "node:path";
import type { PersonalityFolders } from "../files/personality-folders.ts";
import type { OmpPaths } from "./omp-paths.ts";

export class OmpPersonalityFolders implements PersonalityFolders {
  constructor(private readonly omp: OmpPaths) {}

  project(currentFolder: string): string {
    return resolve(currentFolder, this.omp.CONFIG_DIR_NAME, "personalities");
  }

  user(): string {
    return resolve(this.omp.getAgentDir(), "personalities");
  }
}
