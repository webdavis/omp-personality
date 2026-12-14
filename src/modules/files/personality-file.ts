export interface PersonalityFile {
  name: string;
  path: string;
  body: string;
  description?: string;
  reminder?: string;
  models?: string[];
}
