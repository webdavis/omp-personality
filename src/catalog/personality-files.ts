import type { PersonalityFile, Source } from "./personality.ts";

export interface PersonalityFolder {
  path: string;
  source: Source;
}

export interface PersonalityFiles {
  read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: string[] }>;
  copy(path: string, folder: string): Promise<string>;
}
