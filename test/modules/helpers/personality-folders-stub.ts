import { join } from "node:path";
import type { PersonalityFolders } from "../../../src/modules/files/personality-folders.ts";

export class PersonalityFoldersStub implements PersonalityFolders {
  constructor(private readonly userFolder: string) {}

  project(currentFolder: string): string {
    return join(currentFolder, ".omp", "personalities");
  }

  user(): string {
    return this.userFolder;
  }
}
