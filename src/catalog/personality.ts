export type Source = "project" | "user" | "bundled";

export interface PersonalityFile {
  path: string;
  source: Source;
  text: string;
}

export interface Personality {
  name: string;
  description?: string;
  text: string;
  path: string;
  source: Source;
}
