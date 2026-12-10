import type { Problem } from "../notices/notice.ts";
import type { PersonalityFile, Source } from "./personality.ts";

export interface PersonalityFolder {
  path: string;
  source: Source;
}

export interface PersonalityFiles {
  read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: Problem[] }>;
  copy(path: string, folder: string): Promise<string>;
}
