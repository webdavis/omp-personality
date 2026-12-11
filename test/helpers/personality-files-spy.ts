import type { PersonalityFile } from "../../src/catalog/personality.ts";
import type { PersonalityFiles, PersonalityFolder } from "../../src/catalog/personality-files.ts";

export class PersonalityFilesSpy implements PersonalityFiles {
  readonly messages: (readonly PersonalityFolder[])[] = [];
  files: PersonalityFile[] = [];
  problems: string[] = [];

  async read(folders: readonly PersonalityFolder[]): Promise<{ files: PersonalityFile[]; problems: string[] }> {
    this.messages.push(folders);
    return { files: this.files, problems: this.problems };
  }
}
