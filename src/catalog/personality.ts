export type Source = "project" | "user" | "bundled";

export const SOURCES_FIRST_WINS: readonly Source[] = ["project", "user", "bundled"];

export interface PersonalityFile {
  path: string;
  source: Source;
  text: string;
}

export interface Personality {
  name: string;
  description?: string;
  reminder?: string;
  models?: string[];
  text: string;
  path: string;
  source: Source;
}
