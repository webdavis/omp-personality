export interface PersonalityFile {
  name: string;
  path: string;
  text: string;
  body: string;
  description?: string;
  reminder?: string;
  models?: string[];
}
